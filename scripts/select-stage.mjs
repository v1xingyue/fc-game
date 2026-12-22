// Use a fixed course when comparing driving, timing, or audio between runs.
export async function selectSnowRidge(page,action='click'){
 await page.getByRole('button',{name:'选择地图',exact:true})[action]()
 const picker=page.getByRole('dialog',{name:'选择地图'})
 await picker.getByRole('button',{name:'SS 01 山地'})[action]()
}
