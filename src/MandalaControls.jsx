import React, { useState } from 'react'
import { Button, Form, Row, Col, ToggleButtonGroup, ToggleButton } from 'react-bootstrap'
import Collapse from 'react-bootstrap/Collapse'
import { MandalaLib } from './mandalalibraries'
import { ColorChooser } from './ColorChooser'
import { autoFillWrap, randomDrawWrap } from './zoom'
import { downloadMandala } from './downloadmandala'

export function MandalaControls({slider1, handleSlider1Change, slider2, handleSlider2Change, slider3, handleSlider3Change, myLightDark, myPalette, 
    setMyPalette, setCurrentColor, toastId, resetCanvas, ctxRef, color, width, radioValue, handleRadioChange, handleMandalaFileInput, fileInputRef, 
    handleUndo, canvasRef, undoRef, handleDrawFillChange, fillOption, handleTesselate, drawOption, colors, setColorHelper, colorHelper, selectedColor, 
    setSelectedColor, isZoomRef, zoomCanvasRef, quxRef, quyRef, tesselOption, handleTesselChange, gradientOption, handleGradientChange, animate, 
    handleAnimate, drawColorStyle, setDrawColorStyle, handleRotate}) {
        
    // is the control tray open?
    const [trayOpen, setTrayOpen] = useState(false)
    const [colorOpen, setColorOpen] = useState(false)
    const [buttonsOpen, setButtonsOpen] = useState(false)
    const handleOpen = () => {
      setTrayOpen(!trayOpen)
    }
    const handleColorOpen = () => {
      setColorOpen(!colorOpen)
    }
    const handleButtonsOpen = () => {
      setButtonsOpen(!buttonsOpen)
    }

    const randomDrawUndoWrapper = (width, slider1, slider2, ctxRef, color, canvasRef, undoRef, isZoomRef) => {
      // make undo possible
      if (!isZoomRef.current) {
        undoRef.current = canvasRef.current.toDataURL("image/png")      
      }
      randomDrawWrap(width, slider1, slider2, ctxRef, color, isZoomRef, zoomCanvasRef, quxRef, quyRef)
    }

    const autoFillUndoWrapper = (ctxRef, width, myPalette, slider1, slider3, tesselOption, radioValue, canvasRef, undoRef, isZoomRef) => {
      // make undo possible
      if (!isZoomRef.current) {
        undoRef.current = canvasRef.current.toDataURL("image/png")      
      }
      autoFillWrap(ctxRef, width, myPalette, slider1, slider3, tesselOption, gradientOption, radioValue, isZoomRef, zoomCanvasRef, quxRef, quyRef)
    }
    
    const downloadMandalaWrap = () => {downloadMandala(canvasRef)}

    return <>
    <Row><Col><p><font color="#FFF">Click and drag to draw, change button to fill, Gridlines in gray are not part of the output</font></p></Col>
    <Col className='text-end'>
    <Button onClick={handleOpen}>{(trayOpen ? 'Hide' : 'Show')} Symmetry Controls</Button>
    </Col></Row>
    <Collapse in={trayOpen}>
      <div id="control-drawer">
      <Row><Col className='text-center'></Col>    
    <Row><Col className='text-center'>
    <Form>
      <Form.Label className="text-white" htmlFor="slider1">Symmetry Degree: {slider1}</Form.Label>
      <Form.Range
          id={"slider1"}
          min={2}
          max={50}
          value={slider1}
          onChange={(e) => handleSlider1Change(e)}
      />
      <Form.Label className="text-white" htmlFor="slider2">Brush Size: {slider2}</Form.Label>
      <Form.Range
          id={"slider2"}
          min={2}
          max={24}
          value={slider2}
          onChange={(e) => handleSlider2Change(e)}
      />      
      <Form.Label className="text-white" htmlFor="slider3">Auto Fill Pattern Repeat: {slider3}</Form.Label>
      <Form.Range
          id={"slider3"}
          min={2}
          max={25}
          value={slider3}
          onChange={(e) => handleSlider3Change(e)}
      />      
    </Form>
      </Col></Row></Row>
      </div>
    </Collapse>
    <Row style={{marginBottom: "20px"}}>
    <Col className='text-end'>
    <Button onClick={handleColorOpen}>{(colorOpen ? 'Hide' : 'Show')} Color Controls</Button>
    </Col>
    </Row>
    <Collapse in={colorOpen}><div id="control-drawer">
    <Row><Col className='text-center'>
    <ColorChooser myLightDark={myLightDark} myPalette={myPalette} setMyPalette={setMyPalette} setCurrentColor={setCurrentColor} skipPalButton={true}
      handleFileInput={(event) => {return MandalaLib.handleFileInput(event, toastId, myPalette, setMyPalette, myLightDark)}} colors={colors}
      colorHelper={colorHelper} setColorHelper={setColorHelper} selectedColor={selectedColor} setSelectedColor={setSelectedColor}
      drawColorStyle={drawColorStyle} setDrawColorStyle={setDrawColorStyle} />
    </Col></Row>
    </div>
    </Collapse>
    <Row>
    <Col className='text-end'>
    <Button onClick={handleButtonsOpen}>{(buttonsOpen ? 'Hide' : 'Show')} Drawing Controls</Button>
    </Col>
    </Row>
    <Collapse in={buttonsOpen}><div id="control-drawer">    
    <Row><Col className='text-center' style={{marginTop: '20px'}}>
      <div style={{display: 'inline-block'}}>
        <Button onClick={resetCanvas}>Reset Canvas</Button> 
      </div>
      <div style={{display: 'inline-block', marginLeft: '20px'}}>
        <Button onClick={() => {randomDrawUndoWrapper(width, slider1, slider2, ctxRef, color, canvasRef, undoRef, isZoomRef)}}>Random Mandala</Button>
      </div>
      <div style={{display: 'inline-block', marginLeft: '20px'}}>
        <Button onClick={() => {autoFillUndoWrapper(ctxRef, width, myPalette, slider1, slider3, tesselOption, radioValue, canvasRef, undoRef, isZoomRef)}}>Automatically Fill Areas</Button>
      </div>
      <div style={{display: 'inline-block', marginLeft: '20px'}}>
        <Button onClick={() => {handleTesselate()}}>Tessellate</Button>
      </div>
      <div style={{display: 'inline-block', marginLeft: '20px'}}>
        <Button onClick={() => {handleUndo()}}>Undo</Button>
      </div>
      <div style={{display: 'inline-block', marginLeft: '20px'}}>
        <Button onClick={() => {handleAnimate()}}>{(animate ? "Stop" : "Start")} Animation</Button>
      </div>
      <div style={{display: 'inline-block', marginLeft: '20px'}}>
        <Button id="Download_Mandala" onClick={downloadMandalaWrap}>Download Mandala</Button>
      </div>
    </Col></Row><Row><Col className='text-center' style={{marginTop: '20px'}}>
    <h2>Choose fill behavior:</h2>
    {/* if you add more options here also fix up the clamp in the QueryParams */}
    <ToggleButtonGroup type="radio" name="radioGroup" defaultValue={fillOption} onChange={handleRadioChange}>
      <ToggleButton
        id="allselect"
        value="fillAll"
        variant="outline-primary">
      Color all symmetrical</ToggleButton>
      <ToggleButton
        id="halfselect"
        value="fillHalf"
        variant="outline-primary">
      Color every other symmetrical</ToggleButton>
      <ToggleButton
        id="oneselect"
        value="fillOne"
        variant="outline-primary">
      Color One</ToggleButton>
    </ToggleButtonGroup>
    </Col></Row>
    <Row><Col className='text-center' style={{marginTop: '20px'}}>
    <h2>Choose Gradient behavior:</h2>
    <ToggleButtonGroup type="radio" name="gradientGroup" defaultValue={gradientOption} onChange={handleGradientChange}>
      <ToggleButton
        id="noneOption"
        value="none"
        variant="outline-primary">
          No Gradient
        </ToggleButton>
      <ToggleButton
        id="hueOption"
        value="hue"
        variant="outline-primary">
          Hue
        </ToggleButton>
      <ToggleButton
        id="saturationOption"
        value="saturation"
        variant="outline-primary">
          Saturation
        </ToggleButton>
      <ToggleButton
        id="luminanceOption"
        value="luminance"
        variant="outline-primary">
          Luminance
        </ToggleButton>
    </ToggleButtonGroup>
    </Col>
    </Row>
    <Row><Col style={{marginTop: '20px'}}>
    <h2>Choose Tessellation-as-you-go behavior:</h2>
    <ToggleButtonGroup type="radio" name="tesselGroup" defaultValue={tesselOption} onChange={handleTesselChange}>
      <ToggleButton
        id="noneTessOption"
        value="none"
        variant="outline-primary">
          No Tessellation
        </ToggleButton>
      <ToggleButton
        id="singleOption"
        value="single"
        variant="outline-primary"
      >Tessellation</ToggleButton>
      <ToggleButton
        id="doubleOption"
        value="double"
        variant="outline-primary"
      >Double Tessellation</ToggleButton>
      <ToggleButton
        id="insideOption"
        value="recenter"
        variant="outline-primary"
      >Recenter Drawing</ToggleButton>
      <ToggleButton
        id="gridOption"
        value="grid"
        variant="outline-primary"
      >Grid Pattern</ToggleButton>
    </ToggleButtonGroup>
    </Col></Row>
    <Row><Col style={{marginTop: '20px'}}><Button id="rotate_Mandala" onClick={() => {handleRotate()}}>Swap Center and Edge</Button></Col></Row>
    <Row><Col className='test-center' style={{marginTop: '20px'}}>
    <h2>Choose Mouse Behavior:</h2>
    <ToggleButtonGroup type="radio" name="drawFill" defaultValue={drawOption} onChange={handleDrawFillChange}>
      <ToggleButton
        id="draw"
        value="draw"
        variant="outline-primary">
          Draw Mode
        </ToggleButton>
      <ToggleButton
        id="fill"
        value="fill"
        variant="outline-primary">
          Fill Mode
        </ToggleButton>        
      <ToggleButton
        id="zoom"
        value="zoom"
        variant="outline-primary">
          Zoom Mode
        </ToggleButton>        
      <ToggleButton
        id="drop"
        value="drop"
        variant="outline-primary">
          Color Picker Mode
        </ToggleButton>        
    </ToggleButtonGroup>
    <p><font color="#ffffff">First zoom zooms in, second zooms back out.  Undo is not available while zoomed in, but can undo what was done while zoomed in when zoomed back out.</font></p>
    </Col></Row>
    <Row><Col className='text-center'>
    <Form.Label htmlFor="file-input"><h3>Reload a saved PNG Mandala:</h3></Form.Label>
      <div style={{width: '80%', marginBottom: '20px'}}>
        <Form.Control id="file-input" accept="image/png" onChange={handleMandalaFileInput} multiple={false} ref={fileInputRef}
            type={'file'} style={{display: 'inline-block', marginLeft: '21%', marginRight: '25%' }} className="form-control" />
      </div>   </Col></Row> 
      </div>
      </Collapse>      
    </>
}