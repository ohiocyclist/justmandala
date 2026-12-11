export class getMandalaHelpers {

  static getLocalCoordinates = (ev, chartRef) => {
    if (ev.type.includes("touch")) {
      // this was the last step in getting mobile working.  Without referring to touch, the coordinates are off the page.
      var touch = ev.touches[0] || ev.changedTouches[0]
      var realTarget = document.elementFromPoint(touch.clientX, touch.clientY)      
      ev.offsetX = touch.clientX - realTarget.getBoundingClientRect().x
      ev.offsetY = touch.clientY - realTarget.getBoundingClientRect().y
      const rect = chartRef.current.getBoundingClientRect()
      return [touch.clientX - rect.left + 0.5, touch.clientY - rect.top + 0.5]
    }
    // mouse/desktop is comparatively simpler.
    const rect = chartRef.current.getBoundingClientRect()
    return [ev.clientX - rect.left + 0.5, ev.clientY - rect.top + 0.5]
  }

  static getSymmetryPoints = (x, y, width, slider1, tessel, extraMirror=true, gridPull=false) => {
    // The coordinate system has its origin at the center of the canvas,
    // has up as 0 degrees, right as 90 deg, down as 180 deg, and left as 270 deg.
    var ctrX = width / 2
    var ctrY = width / 2
    const xCenter = ctrX
    if (tessel === 'recenter') {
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
    // if we're doing the grid, symmetry in the grid square
    if (tessel === 'grid') {
      ctrX = ctrX * 0.25
      ctrY = ctrY * 0.25
    }
    let relX = x - ctrX
    let relY = ctrY - y
    let dist = Math.hypot(relX, relY)
    let angle = Math.atan2(relX, relY) // Radians
    let result = []
    let gridLines = []
    // push all the originals, then all the mirrors
    for (let i = 0; i < slider1; i++) {
      // step through all the angles in radial symmetry
      let theta = angle + ((Math.PI * 2) / slider1) * i // Radians
      x = ctrX + Math.sin(theta) * dist
      y = ctrY - Math.cos(theta) * dist
      result.push([Math.floor(x), Math.floor(y)])
      // create all the gridlines
      let gridX = ctrX + Math.sin(((Math.PI * 2) / slider1) * i) * 0.9 * ctrX
      let gridY = ctrY - Math.cos(((Math.PI * 2) / slider1) * i) * 0.9 * ctrY
      gridLines.push([gridX, gridY])
    }
    // this mirrors the points around the spoke of the symmetry
    // hence symmetry === 2 is actually 4 etc.
    // but it allows the user to easily draw closed areas
    // put another left / right mirroring into the symmetry points
    if (extraMirror && tessel !== 'grid') {
      for (let i = 0; i < slider1; i++) {
        let theta = angle + ((Math.PI * 2) / slider1) * i // Radians
        y = ctrY - Math.cos(theta) * dist
        x = ctrX - Math.sin(theta) * dist
        result.push([Math.floor(x), Math.floor(y)])
      }
    }

    const preLength = result.length

    if (tessel === 'single' || tessel === 'double') {
      // make the copies in the corners
      // insert a break by adding -1, -1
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
    if (tessel === 'double') {
      // make the copies above, below, and to the sides
      const newresults = []
      // to make the every-other work right, push one set, then the next
      for (let i = 0; i < preLength; i++) {
        if (result[i][0] < xCenter) {
          newresults.push([result[i][0] + xCenter, result[i][1]])
        } else {
          newresults.push([result[i][0] - xCenter, result[i][1]])
        }
      }
      for (let i = 0; i < preLength; i++) {
        if (result[i][1] < xCenter) {
          newresults.push([result[i][0], result[i][1] + xCenter])
        } else {
          newresults.push([result[i][0], result[i][1] - xCenter])
        }
      }
      result = [...result, ...newresults]
    }
    if (tessel === 'recenter') {
      // need copies at the other quarter points
      const newresults = []
      for (let i = 0; i < preLength; i++) {
        newresults.push([width - result[i][0], result[i][1]])
      }
      for (let i = 0; i < preLength; i++) {
        newresults.push([result[i][0], width - result[i][1]])
      }
      for (let i = 0; i < preLength; i++) {
        newresults.push([width - result[i][0], width - result[i][1]])
      }
      result = [...result, ...newresults]
    }
    if (tessel === 'grid') {
      // need copies at 16 grid points
      const newresults = []
      const gridxy = Math.floor(width / 4)
      for (let i = 0; i < preLength; i++){
        for (let j = 0; j < 4; j++) {
          for (let k = 0; k < 4; k++) {
            let revx = 1
            let revy = 1
            let skipx = 0
            let skipy = 0
            if (j % 2 === 1) {
              revx = -1
              skipx = 1
            }
            if (k % 2 === 1) {
              revy = -1
              skipy = 1
            }
            newresults.push([gridxy * (j + skipx) + revx * result[i][0], gridxy * (k + skipy) + revy * result[i][1]])
          }
        }
      }
      result = [...result, ...newresults]
    }

    if (gridPull) {
      return gridLines
    }
    return result
  }

  static hexToRgb = (hex) => {
      // turn a #ff00B0 into a tuple
      hex = hex.replace(/^#/, "");

      // expand shorthand #fff → #ffffff
      if (hex.length === 3) {
          hex = hex.split("").map(c => c + c).join("");
      }

      const num = parseInt(hex, 16);

      return {
          r: (num >> 16) & 255,
          g: (num >> 8) & 255,
          b: num & 255
      };
  }

  static isWhite = ({ r, g, b, a }) => {
    // put some fudge factor in for off-white
    // lines as drawn have off-white pixels surrounding them for dithering that we just want to fill
    // this can also catch some bright colors however
    // used to only overfill white
    return r > 215 && g > 215 && b > 215
  }

  static getAdjacentWhite = (data, startX, startY, width, height, radioValue) => {
      // figure out what area we can fill
      // faster now, thanks to Copilot
      const maxStack = width * height * 4
      const stack = new Int16Array(maxStack)
      let sp = 0

      startX = Math.floor(startX)
      startY = Math.floor(startY)

      stack[sp++] = startX
      stack[sp++] = startY

      const visited = new Uint8Array(width * height)
      let result = new Int16Array(maxStack)
      let index = 0

      let si = (startY * width + startX) * 4
      let curColorR = data[si]
      let curColorG = data[si + 1]
      let curColorB = data[si + 2]

      while (sp > 1) {
        if (sp > maxStack - 2) {
          console.error('getAdjacentWhite exhausted stack')
          sp = maxStack - 2
        }
        const y = stack[--sp]
        const x = stack[--sp]

        if (x < 0 || y < 0 || x >= width || y >= height) continue

        const idx = y * width + x
        if (visited[idx]) continue
        visited[idx] = 1

        const i = idx * 4
        const r = data[i], g = data[i + 1], b = data[i + 2]

        // Inline your white check for speed
        if (radioValue === "fillOne") {
          if (!(r === curColorR && g === curColorG && b === curColorB)) continue
        } else {
          if (!(r > 215 && g > 215 && b > 215)) continue
        }

        result[index++] = x
        result[index++] = y

        stack[sp++] = x + 1; stack[sp++] = y
        stack[sp++] = x - 1; stack[sp++] = y
        stack[sp++] = x;     stack[sp++] = y + 1
        stack[sp++] = x;     stack[sp++] = y - 1
      }

      result = result.slice(0, index)
      return result

  }

  static euclidDistance(x, y, w, z) {
    // find the distance between x,y and w,z
    return Math.sqrt(Math.pow((x - w), 2) + Math.pow((y - z), 2))
  }

  static maxDistByAngle(allcoords) {
    // let's allow gradients to not be a simple blob from the center
    // find the maximum distance by angle and gradient out to the angle
    // first, find the center of the blob
    let alllength = allcoords.length
    let total = [...allcoords].reduce((acc, curr, index) => {
      if (index % 2 == 0) {
        acc[0] += Number(curr)
      } else {
        acc[1] += Number(curr)
      }
      return acc
    }, [0, 0])
    let xx = Math.round(total[0] * 2 / alllength)
    let yy = Math.round(total[1] * 2 / alllength)
    // next, find the maximum distance by angle
    let maxdist = 0
    let maxdists = {}
    for (let k = 0; k < alllength; k += 2) {
      let x = allcoords[k]
      let y = allcoords[k + 1]
      let thisdist = getMandalaHelpers.euclidDistance(x, y, xx, yy)
      if (thisdist > maxdist) {
        maxdist = thisdist
      }
      let angle = Math.round(10 * Math.atan2(x - xx, y - yy))
      if (!maxdists[angle] || maxdists[angle] < thisdist) {
        maxdists[angle] = thisdist
      }
    }     
    return [xx, yy, maxdists]
  }  
}