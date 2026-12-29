import test from 'node:test'
import assert from 'node:assert/strict'
import {departments} from '../public/roster.js'
import {focusDistance} from '../public/optics.js'
import {buildArcade} from '../public/arcade.js'
import T from '../public/three-170.js?v=summit16'

test('group team members by department and keep the department contact',()=>{
  const members=[{tier:'Design'},{tier:'Design ',teamEmail:'design@example.org'},{tier:'design'},{tier:'Festival coordination'},{}]
  const groups=departments(members)
  assert.deepEqual(groups.map(g=>[g.name,g.people.length]),[['Festival coordination',1],['Design',3],['Organising team',1]])
  assert.equal(groups[1].email,'design@example.org')
  assert.deepEqual(departments([]),[])
})

test('focus moves from the cabin to the skyline and back to the display',()=>{
  for(const [progress,focus] of [[0,12],[1,2.7],[2,34],[3,86],[3.5,5.2]]){
    assert.ok(Math.abs(focusDistance(progress,12)-focus)<1e-5)
  }
})

test('only the platform lighting surrounds the title area',()=>{
  const scene=new T.Scene()
  const animate=buildArcade(scene)
  const batches=[]
  scene.traverse(node=>{if(node.isInstancedMesh)batches.push(node)})
  assert.deepEqual(scene.children.map(c=>c.name),['Platform lighting'])
  assert.equal(batches.length,3)
  assert.ok(batches.every(batch=>batch.count>1))
  assert.ok(batches.some(b=>b.castShadow && b.receiveShadow && b.material.isMeshStandardMaterial &&
    b.material.normalMap?.isDataTexture && b.material.roughnessMap?.isDataTexture))
  assert.ok(batches.some(b=>b.material.emissive.getHex() && b.material.emissiveIntensity>1))
  const lamp=batches.find(b=>b.material.emissive.getHex())
  const intensity=lamp.material.emissiveIntensity
  animate(1)
  assert.notEqual(lamp.material.emissiveIntensity,intensity)
})
