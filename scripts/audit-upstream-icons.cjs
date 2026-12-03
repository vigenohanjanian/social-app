const {execFileSync} = require('node:child_process')
const upstream=process.env.UPSTREAM_SHA || 'bdeb25ed84cf12d06362d4a04939f8caf11d0818'
const tree=ref=>new Map(execFileSync('git',['ls-tree','-r',ref,'assets/icons'],{encoding:'utf8'}).trim().split('\n').map(line=>{const [meta,path]=line.split('\t');return [path,meta.split(' ')[2]]}))
const original=tree(upstream),current=tree('HEAD')
const differences=[],excluded=[],forkOnly=[];let exact=0
for(const [path,sha] of original){
  if(!path.endsWith('.svg')) continue
  if(path==='assets/icons/brands/Mark.svg'){excluded.push(path);continue}
  const moved=path.replace('assets/icons/brands/','assets/icons/ui/')
  const actual=current.get(path)||current.get(moved)
  if(actual===sha) exact++
  else differences.push({path,expected:sha,actual})
}
for(const path of current.keys()) if(path.endsWith('.svg')&&!original.has(path)&&!original.has(path.replace('assets/icons/ui/','assets/icons/brands/')))forkOnly.push(path)
console.log(JSON.stringify({upstream,exact,differences,excluded,forkOnly},null,2))
if(differences.length)process.exitCode=1
