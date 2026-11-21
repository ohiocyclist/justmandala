"use strict";

const moveconst = 6

const doarrays = true

const genecache = [0, 0, 0, 0, 0, 0, 0, 0, 0]
const defaultGene = {
    sectors: 12,
    strokeCount: 120,
    branchProbability: 0.3,
    segmentLength: 7,
    curvature: 0.9,
    direction: 0.7,
    length: 15,
    lenarr: [],
    dirarr: [],
    movarr: [],
    didinit: false
}

// initialize the gene
function geneInit(theGene) {
  theGene.didinit = true
  theGene.segmentLength = 5 + Math.round(4 * Math.random())
  theGene.curvature = 0.5 + 0.7 * Math.random()
  theGene.direction = 0.4 + 0.6 * Math.random()
  theGene.branchProbability = 0.1 + 0.4 * Math.random()
  theGene.length = 10 + Math.round(10 * Math.random())
  let prevlen = theGene.length
  let prevdir = theGene.direction + randomLR(theGene.curvature, -theGene.curvature)
  for (let i = 0; i < theGene.strokeCount; i++) {
    let nlen = prevlen + Math.round(5 * Math.random() - 2)
    if (nlen < 2) nlen = 2
    theGene.lenarr.push(nlen)
    theGene.dirarr.push(prevdir + randomLR(theGene.curvature, -theGene.curvature))
    let thismove = moveconst
    if (Math.random() < 0.2) {
      thismove = 0
    } else if (Math.random() < 0.6) {
      thismove = Math.floor(moveconst / 2)
    }
    theGene.movarr.push(thismove)
    prevlen = theGene.lenarr[i]
    prevdir = theGene.dirarr[i]
  }
}

function crossover(mom, dad, child) {
  const mutationrate = 0.2
  for (let key in mom) {
    if (key.includes('arr')) {
      child[key] = []
      for (let i = 0; i < mom[key].length; i++) {
        let orig = randomLR(mom[key][i], dad[key][i])
        if (Math.random() < mutationrate) {
          child[key].push(orig * (0.9 + 0.2 * Math.random()))
        } else {
          child[key].push(orig)
        }
      }
    } else if (key === "didinit") {
      child[key] = true
    } else if (key === "strokeCount") {
      child[key] = randomLR(mom[key], dad[key])
    } else {
      child[key] = randomLR(mom[key], dad[key]) - 0.1 + 0.2 * Math.random()
    }
  }
}

function randomLR(left, right) {
  if (Math.random() > 0.5) {
    return right
  }
  return left
}

function drawEvoLine(p1, p2, ctxnumber) {
  ctx[ctxnumber].lineWidth = 4

  ctx[ctxnumber].beginPath()
  ctx[ctxnumber].lineCap = "round"
  ctx[ctxnumber].moveTo(p1.x, p1.y)
  ctx[ctxnumber].lineTo(p2.x, p2.y)
  ctx[ctxnumber].stroke()
}

function grow(cell, genes) {

    let newDirection = genes.direction + randomLR(genes.curvature, -genes.curvature)
    if (doarrays) {
      newDirection = genes.dirarr[cell.generation]
    }

    const radfactor = 8 * cell.generation / genes.strokeCount

    let thismove = moveconst
    if (Math.random() < 0.2) {
      thismove = 0
    } else if (Math.random() < 0.6) {
      thismove = Math.floor(moveconst / 2)
    }

    if (doarrays) {
      thismove = genes.movarr[cell.generation]
    }

    const nx =
        cell.x +
        thismove +
        Math.cos(newDirection) *
        genes.segmentLength * radfactor

    const ny =
        cell.y +
        -thismove +
        Math.sin(newDirection) *
        genes.segmentLength * radfactor

    let nlen = genes.length + Math.round(5 * Math.random() - 2)
    if (nlen < 2) nlen = 2
    if (doarrays) {
      nlen = genes.lenarr[cell.generation]
    }

    const child = {
        curvature: cell.curvature,
        x: nx,
        y: ny,
        px: cell.x,
        py: cell.y,
        direction: newDirection,
        generation: cell.generation + 1,
        length: nlen
    }

    return child
}

function notRandomLR(left, right, chooser) {
  if (chooser === 0) return left
  return right
}

function randomCopilotEvolver(thisGene, ctxnumber) {
  const growthPoints = []
  let thisCell = {direction: thisGene.direction, curvature: thisGene.curvature, x: 0, y: 0, px: 0, py: 0, length: thisGene.length, generation: 0}
  growthPoints.push(thisCell)
  for (let i = 0; i < thisGene.strokeCount; i++) {
    let prevCell = structuredClone(thisCell)
    thisCell = grow(thisCell, thisGene)
    growthPoints.push(thisCell)
    // branch
    let conditional = Math.random() < thisGene.branchProbability
    if (doarrays) {
      conditional = thisGene.movarr[thisCell.generation] === 0
    }
    if (conditional) {
      thisCell = grow(thisCell, thisGene)
      growthPoints.push(thisCell)
    }
  }
  for (let stroke of growthPoints) {

      let angle =
          stroke.direction +
          notRandomLR(-thisGene.curvature, thisGene.curvature, thisGene.movarr[stroke.generation]);

      let length =
          stroke.length

      let nx = stroke.x
      let ny = stroke.y

      if (thisGene.movarr[stroke.generation] === 0) {
        nx = stroke.x + Math.cos(angle) * length
        ny = stroke.y + Math.sin(angle) * length
      }

      let next = {
          x: nx,
          y: ny,
          px: stroke.px,
          py: stroke.py
      }

      drawMirrored(next, thisGene.sectors, ctxnumber)
  }  
}

function rotatePoint(x, y, a) {
    return {
        x: (x * Math.cos(a) - y * Math.sin(a)) / 1 + xCenter,
        y: (x * Math.sin(a) + y * Math.cos(a)) / 1 + xCenter
    }
}

function drawMirrored(next, sectors, ctxnumber) {

    const step = Math.PI * 2 / sectors

    for (let i = 0; i < sectors; i++) {

        const rot = i * step

        drawEvoLine(
            rotatePoint(next.px, next.py, rot),
            rotatePoint(next.x, next.y, rot),
            ctxnumber
        )

        drawEvoLine(
            rotatePoint(-next.px, next.py, rot),
            rotatePoint(-next.x,  next.y, rot),
            ctxnumber
        )
    }
}

function randomDraw(momGene, dadGene) {
  load()
  for (let i = 0; i < 9; i++) {
    ctx[i].strokeStyle = color
    ctx[i].lineWidth = 4
  }
  // five styles of random mandala
  const randval = Math.random()
  if (true) {
    for (let i = 0; i < 9; i++) {
      let myGene = structuredClone(defaultGene)
      if (momGene.didinit && dadGene.didinit) {
        crossover(momGene, dadGene, myGene)
      } else {
        geneInit(myGene)
      }
      genecache[i] = myGene
      randomCopilotEvolver(myGene, i)
      selectedref[i] = 0
    }
    document.querySelectorAll('canvas[id^="drawCanvas"]')
        .forEach(d => d.classList.remove("selected-canvas"));    
  }
}

document.getElementById("shufButton").addEventListener("click", () => {
  let momloc = -1
  let dadloc = -1
  for (let i = 0; i < 9; i++) {
    if (selectedref[i]) {
      if (momloc < 0) {
        momloc = i
      } else {
        dadloc = i
        break
      }
    }
  }
  if (dadloc > 0) {
    randomDraw(structuredClone(genecache[momloc]), structuredClone(genecache[dadloc]))
  }
})

randomDraw(defaultGene, defaultGene)
