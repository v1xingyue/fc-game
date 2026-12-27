import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'

export function createUpdateManifest({bytes,versionCode,versionName,updateUrl,signerSha256,commit,notes='性能改进与问题修复'}){
 const channel=new URL(updateUrl)
 if(channel.protocol!=='https:'||channel.username||channel.password||channel.hash)throw Error('Update channel must use HTTPS without credentials or fragments')
 if(!Number.isInteger(versionCode)||versionCode<=0||versionCode>2147483647)throw Error('Invalid Android version code')
 if(typeof versionName!=='string'||!versionName.length||versionName.length>80)throw Error('Invalid Android version name')
 if(!/^[a-f0-9]{64}$/.test(signerSha256))throw Error('Missing release signing certificate SHA-256')
 if(!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(commit))throw Error('Missing source revision')
 if(!bytes.length||bytes.length>200*1024*1024)throw Error('Invalid APK size')
 if(typeof notes!=='string'||notes.length>2000)throw Error('Update notes too long')
 const hash=createHash('sha256').update(bytes).digest('hex')
 return {
  schemaVersion:1,packageName:'io.github.v1xingyue.apexrally',versionCode,versionName,
  apkUrl:new URL(`./Apex-Rally-${versionCode}-${hash.slice(0,12)}.apk`,channel).href,
  sha256:hash,size:bytes.length,signerSha256,
  notes,commit,publishedAt:new Date().toISOString()
 }
}

export function assertReleaseContinuity(previous,next){
 if(previous.schemaVersion!==1||previous.packageName!==next.packageName||previous.signerSha256!==next.signerSha256){
  throw Error('Published update channel has a different signing identity; restore the original signing key')
 }
 if(!Number.isInteger(previous.versionCode)||next.versionCode<previous.versionCode||
  (next.versionCode===previous.versionCode&&next.commit!==previous.commit)){
  throw Error('Published Android version must increase; only the same source revision may rerun the same version')
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [source,destination]=process.argv.slice(2)
 if(!source||!destination)throw Error('Usage: node scripts/android-release.mjs APK OUTPUT_DIR')
 const bytes=await readFile(source)
 const manifest=createUpdateManifest({bytes,versionCode:Number(process.env.ANDROID_VERSION_CODE),
  versionName:process.env.ANDROID_VERSION_NAME,updateUrl:process.env.ANDROID_UPDATE_URL,
  signerSha256:process.env.ANDROID_SIGNER_SHA256,commit:process.env.GITHUB_SHA,
  notes:process.env.ANDROID_RELEASE_NOTES||`更新至 ${process.env.GITHUB_SHA?.slice(0,7)}，包含最新功能与问题修复。`})
 if(process.env.ANDROID_PREVIOUS_MANIFEST){
  assertReleaseContinuity(JSON.parse(await readFile(process.env.ANDROID_PREVIOUS_MANIFEST,'utf8')),manifest)
 }
 await mkdir(destination,{recursive:true})
 await writeFile(join(destination,'Apex-Rally.apk'),bytes)
 await writeFile(join(destination,`Apex-Rally-${manifest.versionCode}-${manifest.sha256.slice(0,12)}.apk`),bytes)
 await writeFile(join(destination,'Apex-Rally.apk.sha256'),`${manifest.sha256}  Apex-Rally.apk\n`)
 await writeFile(join(destination,'android-update.json'),JSON.stringify(manifest,null,2)+'\n')
 console.log(`Prepared Android ${manifest.versionName}: ${bytes.length} bytes, source ${manifest.commit}`)
}
