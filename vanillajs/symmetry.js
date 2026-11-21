"use strict";

let canvas = []
for (let i = 0; i < 3; i++) {
  for (let j = 0; j < 3; j++) {
    canvas.push(document.getElementById("drawCanvas".concat(JSON.stringify(i)).concat(JSON.stringify(j))))
  }
} 

let dotess = 0  // tessellation style
let dograd = 0  // gradient style
const notan = false
const fillablesStyle = 1
let getcanvas, ctx, prevX, prevY
let symmetry = canvas[0].width
let xCenter = symmetry / 2
let slider = document.getElementById("mySlider")
let sliderValueDisplay = document.getElementById("sliderValue")
let slider2 = document.getElementById("mySlider2")
let sliderValueDisplay2 = document.getElementById("sliderValue2")
let color = "#000000"
let drawOrFill = 'draw'
let fillOrOther = 'every'
let fillOrOtherDisplay = document.getElementById("fillOrOther")
let curclicked = "black"
const radius = 220
let flexref = ''

const selectedref = [0, 0, 0, 0, 0, 0, 0, 0, 0]
let firstround = true

/**
 * To reset the canvas, simply run the load function
 * document.getElementById("reset").addEventListener("click", load);
 */

function load() {
  /**
   * On your DOM, your Canvas ID must be drawCanvas
   */
  ctx = []
  for (let i = 0; i < canvas.length; i++) {

    ctx.push(canvas[i].getContext("2d"))
    ctx[i].fillStyle = 'white'
    ctx[i].fillRect(0, 0, symmetry, symmetry);

    ctx[i].strokeStyle = "rgba(0,0,0,0.2)";
    ctx[i].lineWidth = 0.5;
    // Guides lines

    let lastDistance = 0
    let scale = 1
    let isPinching = false

    // select by clicking on a tile
    if (firstround) {
      canvas[i].addEventListener("mousedown", (event) => evoselect(event, i))
      canvas[i].addEventListener("touchstart", (event) => evoselect(event, i))
    }
  }
  firstround = false
}

function evoselect(event, i) {
    // Remove selection from all canvases
    /* document.querySelectorAll("canvas").forEach(canvas => {
        canvas.style.border = "1px solid transparent"
    }) */

    if (selectedref[i]) {
      event.target.classList.remove("selected-canvas")
      selectedref[i] = 0
    } else {
      event.target.classList.add("selected-canvas")
      selectedref[i] = 1
    }

}

function getSymmetryPoints(x, y, domirror=true) {
  // The coordinate system has its origin at the center of the canvas,
  // has up as 0 degrees, right as 90 deg, down as 180 deg, and left as 270 deg.
  let ctrX = Math.floor(symmetry / 2)
  let ctrY = Math.floor(symmetry / 2)
  if (dotess === 3) {
    if (x < xCenter) {
      ctrX = ctrX * 0.5
      if (y < xCenter) {
        ctrY = ctrY * 0.5
      } else {
        ctrY = ctrY * 1.5
      }
    } else {
      ctrX = ctrX * 1.5
      if (y < xCenter) {
        ctrY = ctrY * 0.5
      } else {
        ctrY = ctrY * 1.5
      }
    }
  }
  let relX = x - ctrX
  let relY = ctrY - y
  let dist = Math.hypot(relX, relY)
  let angle = Math.atan2(relX, relY) // Radians
  let result = []
  let radian = Number(sliderValueDisplay2.textContent)
  // push all the originals, then all the mirrors
  for (let i = 0; i < radian; i++) {
    let theta = angle + ((Math.PI * 2) / radian) * i // Radians
    x = ctrX + Math.sin(theta) * dist
    y = ctrY - Math.cos(theta) * dist
    result.push([Math.round(x), Math.round(y)])
  }
  // this mirrors the points around the spoke of the symmetry
  // hence symmetry === 2 is actually 4 etc.
  // but it allows the user to easily draw closed areas
  if (domirror) {
    for (let i = 0; i < radian; i++) {
      let theta = angle + ((Math.PI * 2) / radian) * i // Radians
      y = ctrY - Math.cos(theta) * dist
      x = ctrX - Math.sin(theta) * dist
      result.push([Math.round(x), Math.round(y)])
    }
  }

  let prelength = result.length
  if (dotess === 1 || dotess === 2) {
    // make the copies in the corners
    const newresults = []
    for (let i = 0; i < result.length; i++) {
      // remap by quadrant
      if (result[i][0] >= xCenter && result[i][1] >= xCenter) {
        newresults.push([result[i][0] - xCenter, result[i][1] - xCenter])
      } else if (result[i][0] >= xCenter && result[i][1] < xCenter) {
        newresults.push([result[i][0] - xCenter, result[i][1] + xCenter])
      } else if (result[i][0] < xCenter && result[i][1] >= xCenter) {
        newresults.push([result[i][0] + xCenter, result[i][1] - xCenter])
      } else if (result[i][0] < xCenter && result[i][1] < xCenter) {
        newresults.push([result[i][0] + xCenter, result[i][1] + xCenter])
      }
    }
    result = [...result, ...newresults]
  } 
  if (dotess === 2) {
    // make the copies above, below, and to the sides
    const newresults = []
    // to make the every-other work right, push one set, then the next
    for (let i = 0; i < prelength; i++) {
      if (result[i][0] < xCenter) {
        newresults.push([result[i][0] + xCenter, result[i][1]])
      } else {
        newresults.push([result[i][0] - xCenter, result[i][1]])
      }
    }
    for (let i = 0; i < prelength; i++) {
      if (result[i][1] < xCenter) {
        newresults.push([result[i][0], result[i][1] + xCenter])
      } else {
        newresults.push([result[i][0], result[i][1] - xCenter])
      }
    }
    result = [...result, ...newresults]
  }
  if (dotess === 3) {
    // need copies at the other quarter points
    const newresults = []
    for (let i = 0; i < prelength; i++) {
      newresults.push([symmetry - result[i][0], result[i][1]])
      newresults.push([result[i][0], symmetry - result[i][1]])
      newresults.push([symmetry - result[i][0], symmetry - result[i][1]])
    }
    result = [...result, ...newresults]
  }

  //console.log(result)
  return result
}

function drawLine(x1, y1, x2, y2, skipcheck=false) {
  // connect a beginning and ending points
  const startPoints = getSymmetryPoints(x1, y1)
  const endPoints = getSymmetryPoints(x2, y2)

  ctx.lineWidth = Number(sliderValueDisplay.textContent)

  ctx.beginPath()
  ctx.lineCap = "round"

  for (var i = 0; i < startPoints.length; i++) {
    // skipcheck:  tessellation draw needs this check against long lines.  Some random draws need to NOT have this check.
    if (skipcheck || euclidDistance(startPoints[i][0], startPoints[i][1], endPoints[i][0], endPoints[i][1]) < (xCenter * 1)) {
      ctx.moveTo(startPoints[i][0], startPoints[i][1])
      ctx.lineTo(endPoints[i][0], endPoints[i][1])
    }
  }

  ctx.stroke()

}

// Get local coor in an array
function getLocalCoordinates(ev) {
  if (ev.type == "touchmove") {
    var touch = ev.touches[0] || ev.changedTouches[0]
    var realTarget = document.elementFromPoint(touch.clientX, touch.clientY)
    ev.offsetX = touch.clientX - realTarget.getBoundingClientRect().x
    ev.offsetY = touch.clientY - realTarget.getBoundingClientRect().y
  }
  return [ev.offsetX + 0.5, ev.offsetY + 0.5]
}

function euclidDistance(x, y, w, z) {
  // find the distance between x,y and w,z
  return Math.sqrt(Math.pow((x - w), 2) + Math.pow((y - z), 2))
}
