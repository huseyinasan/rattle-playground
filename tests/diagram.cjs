'use strict'
const fs = require('node:fs')
const assert = require('node:assert/strict')

// Exercise the actual SVG frames in Node without installing a browser library.
function drawing(fileName) {
  const vm = require('node:vm')
  const parents = new WeakMap()
  function element(tag) {
    return {
      tag, attrs:{}, children:[],
      get firstChild() {return this.children[0]},
      get lastChild() {return this.children.at(-1)},
      replaceChildren() {this.children = []},
      // Appending a drawn shape to a group moves it out of the SVG root.
      append(...nodes) {
        for (const child of nodes) {
          const previous = parents.get(child)
          if (previous) previous.children = previous.children.filter(el=>el!==child)
          this.children.push(child)
          parents.set(child,this)
        }
      },
      setAttribute(k,v) {
        assert.doesNotMatch(String(v),/NaN|Infinity|undefined/)
        this.attrs[k]=v
      }
    }
  }
  const context = vm.createContext({document:{createElementNS:(_,tag)=>element(tag)}})
  for (const file of ['guide.js',fileName]) {
    const source = fs.readFileSync(require.resolve('../dist/experiments/'+file),'utf8')
    vm.runInContext(source,context,{filename:file})
  }
  return {context,element}
}

module.exports = drawing
