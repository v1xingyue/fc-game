import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createUpdateManifest,assertReleaseContinuity} from './android-release.mjs'

const fixture=()=>({bytes:Buffer.from('APK fixture'),versionCode:42,versionName:'0.1.42',
 updateUrl:'https://example.com/game/downloads/android-update.json',signerSha256:'a'.repeat(64),commit:'b'.repeat(40)})

test('release metadata binds the APK bytes, signing identity, version and project URL',()=>{
 const input=fixture(),manifest=createUpdateManifest(input)
 assert.equal(manifest.packageName,'io.github.v1xingyue.apexrally')
 assert.equal(manifest.versionCode,42)
 assert.equal(manifest.apkUrl,`https://example.com/game/downloads/Apex-Rally-42-${manifest.sha256.slice(0,12)}.apk`)
 assert.equal(manifest.sha256,createHash('sha256').update(input.bytes).digest('hex'))
 assert.equal(manifest.size,input.bytes.length)
 assert.equal(manifest.signerSha256,input.signerSha256)
 assert.equal(manifest.commit,input.commit)
})

test('published signing keys and increasing versions survive subsequent releases',()=>{
 const previous=createUpdateManifest(fixture())
 assert.doesNotThrow(()=>assertReleaseContinuity(previous,{...previous,versionCode:43,commit:'c'.repeat(40)}))
 assert.doesNotThrow(()=>assertReleaseContinuity(previous,previous))
 for(const patch of [{signerSha256:'c'.repeat(64)},{versionCode:41},{commit:'c'.repeat(40)},{packageName:'other.app'}]){
  assert.throws(()=>assertReleaseContinuity(previous,{...previous,...patch}))
 }
})

test('release preparation rejects unsigned identities, unsafe URLs and invalid version codes',()=>{
 for(const patch of [{signerSha256:''},{updateUrl:'http://example.com/update.json'},
  {updateUrl:'https://user:password@example.com/update.json'},{versionCode:0},{versionCode:1.5},
  {versionCode:2147483648},{bytes:Buffer.alloc(0)},{commit:''},{notes:'x'.repeat(2001)}]){
  assert.throws(()=>createUpdateManifest({...fixture(),...patch}))
 }
})
