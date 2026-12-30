const vm = require('node:vm')
const assert = require('node:assert/strict')
const elements = {}
function element(){
  return {style:{},children:[],append(b){this.children.push(b)},
    set innerHTML(v){this.title=v;this.children=[]},
    getContext(){return {fillRect(){}}}}
}
const env=vm.createContext({document:{createElement:element,
  querySelector:s=>elements[s]??=element()},requestAnimationFrame(){}})
const run=code=>vm.runInContext(code,env)
run(require('node:fs').readFileSync(__dirname+'/game.js','utf8'))
const choose=i=>elements.article.children[i].onclick()
for(let n=0;n<32;n++){
  run('reset()')
  choose(n>>4)
  choose((n>>3)&1)
  let errors=0
  for(let j=0;j<3;j++){
    run('press("w");for(let i=0;i<25;i++)walk(.05);keys.clear();investigate()')
    const i=(n>>j)&1
    if(i!==[1,0,1][j])errors++
    choose(i)
  }
  assert.ok(elements.article.title.includes(['雨停之前','留校一夜','下一位播音员'][Math.min(errors,2)]))
}
run('reset();render();resume();press("s");walk(10)')
assert.equal(run('x'),1.2)
console.log('32 routes and corridor boundary passed')
