// Car numbers are stable save IDs. The order here only controls the garage.
export const vehicles=[
 {number:'07',name:'赤峰',style:'四门拉力赛车',kind:'sedan',color:'#ff571c',paint:'#fffaf2',rim:'#c1b6a3'},
 {number:'23',name:'极光',style:'宽体双门轿跑',kind:'coupe',color:'#55f5d8',paint:'#1647de',rim:'#e3ae52'},
 {number:'36',name:'闪电',style:'两厢拉力赛车',kind:'hatch',color:'#ffda36',paint:'#ffb900',rim:'#fff9de'},
 {number:'58',name:'山魈',style:'越野竞速皮卡',kind:'pickup',color:'#96ee62',paint:'#167754',rim:'#b39259'},
 {number:'91',name:'烈焰',style:'复古 GT 跑车',kind:'gt',color:'#ff6965',paint:'#cc1329',rim:'#e6d7ba'}
] as const
export type Vehicle=typeof vehicles[number]
export const vehicleByNumber=(number:string|null)=>vehicles.find(v=>v.number===number)??vehicles[0]
