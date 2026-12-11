import { getMandalaHelpers } from './getlocalcoordinates.js'
import { rgbToHsv, hsvToRgb } from './hsvfunctions.js'

export default function fill(e, x, y, ctx, color, width, slider1, radioValue, tessel, gradient) {
  let symmetricPoints = []
  // fill on any condition that isn't simply wiggling the mouse
  let anyFill = false
  if (e.buttons == 1 || e.type.includes("touch") || e.type.includes("click")) {
    const img = ctx.getImageData(0, 0, width, width)
    const data = img.data
    let allcoords = getMandalaHelpers.getAdjacentWhite(data, x, y, width, width, radioValue)
    const pimg = ctx.getImageData(x, y, 1, 1)
    const da = pimg.data    
    const refr = da[0]
    const refg = da[1]
    const refb = da[2]      
    // help target small areas
    if (allcoords.length < 1000) {
      for (let i = 0; i < Math.min(allcoords.length, 400); i += 8) {
        let thispoints = getMandalaHelpers.getSymmetryPoints(allcoords[i], allcoords[i + 1], width, slider1, tessel)
        symmetricPoints = [...symmetricPoints, ...thispoints]
      }
    } else {
      symmetricPoints = getMandalaHelpers.getSymmetryPoints(x, y, width, slider1, tessel)
    }
    let usecolor = getMandalaHelpers.hexToRgb(color)
    let idx = 0
    for (const [prex, prey] of symmetricPoints) {
      // there tend to be two mirrors in one white zone, necessitating division by 4 to hit every other white zone
      // this is because there are both symmetry copies and mirror copies
      if (idx % 2 != 0 && radioValue === 'fillHalf') {
        idx = idx + 1
        continue
      }
      // it actually depends a little bit how the user traces.  Some traces create connected areas, some divided.
      // if there is a divided area, then the fill really will be every 4th instead of every other.
      if (tessel === "none" && idx >= Math.floor(symmetricPoints.length / 2) && radioValue === 'fillHalf') {idx = idx + 1; continue}
      if (tessel === "single" && ((idx >= Math.floor(symmetricPoints.length / 4) && idx < Math.floor(symmetricPoints.length / 2)) 
        || idx >= Math.floor(symmetricPoints.length * 3 / 4)) && radioValue === 'fillHalf') {idx = idx + 1; continue}
      if (tessel === "double" && ((idx >= Math.floor(symmetricPoints.length / 8) && idx < Math.floor(symmetricPoints.length / 4)) 
        || (idx >= Math.floor(symmetricPoints.length * 3 / 8) && idx < Math.floor(symmetricPoints.length / 2))
        || (idx >= Math.floor(symmetricPoints.length * 5 / 8) && idx < Math.floor(symmetricPoints.length * 3 / 4))
        || (idx >= Math.floor(symmetricPoints.length * 7 / 8))) && radioValue === 'fillHalf') {
          idx = idx + 1
          continue
      }

      idx = idx + 1
      let allcoords = []
      const i = (Math.floor(prey) * width + Math.floor(prex)) * 4
      // fillOne can overfill any color.  The others only overfill white.  White has some wiggle room for off-white.
      if (radioValue === 'fillOne' || getMandalaHelpers.isWhite({r: data[i], g: data[i + 1], b: data[i + 2], a: data[i + 3]})) {
        allcoords = getMandalaHelpers.getAdjacentWhite(data, Math.floor(prex), Math.floor(prey), width, width, radioValue)
      } else {
        //console.log("pixel not white")
      }

      const [xx, yy, maxdists] = getMandalaHelpers.maxDistByAngle(allcoords)
      for (let j = 0; j < allcoords.length; j += 2) {
        let x = allcoords[j]
        let y = allcoords[j + 1]
        const i = (y * width + x) * 4
        let angle = Math.round(10 * Math.atan2(x - xx, y - yy))
        let basehsv = rgbToHsv(usecolor.r, usecolor.g, usecolor.b)
        let thisdist = getMandalaHelpers.euclidDistance(x, y, xx, yy)
        if (gradient === 'hue') {
          basehsv.h = basehsv.h - 60 * thisdist / maxdists[angle]
          //console.log(angle, maxdists[angle])
        } else if (gradient === 'saturation') {
          basehsv.s = 0.8 * ( 1 - thisdist / maxdists[angle]) + 0.2
        } else if (gradient === 'luminance') {
          basehsv.v = 0.8 * ( 1 - thisdist / maxdists[angle]) + 0.2
        }
        if (basehsv.h < 0) basehsv.h += 360
        let tusecolor = hsvToRgb(basehsv.h, basehsv.s, basehsv.v)
        data[i]     = tusecolor.r
        data[i + 1] = tusecolor.g
        data[i + 2] = tusecolor.b
        data[i + 3] = 255
      }
      // limit one to one
      if (radioValue === 'fillOne') {
        break
      }
    }
    ctx.putImageData(img, 0, 0)
    anyFill = true
  }
  return anyFill
}
