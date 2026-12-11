const { rgbToHsv, hsvToRgb } = require('../hsvfunctions');

describe('Color Converter', () => {
  // Test conversion from RGB to HSV
  test('rgbToHsv should convert correct values', () => {
    expect(rgbToHsv(255, 0, 0)).toStrictEqual({ h: 0, s: 100, v: 100 });
    expect(rgbToHsv(0, 255, 0)).toStrictEqual({ h: 120, s: 100, v: 100 });
    expect(rgbToHsv(0, 0, 255)).toStrictEqual({ h: 240, s: 100, v: 100 });
    expect(rgbToHsv(238, 32, 32)).toStrictEqual({ h: 0, s: 87, v: 93 });
  });

  // Test conversion from HSV back to RGB
  test('hsvToRgb should convert correct values', () => {
    expect(hsvToRgb(0, 100, 100)).toStrictEqual({ r: 255, g: 0, b: 0 });
    expect(hsvToRgb(120, 100, 100)).toStrictEqual({ r: 0, g: 255, b: 0 });
    expect(hsvToRgb(240, 100, 100)).toStrictEqual({ r: 0, g: 0, b: 255 });
    expect(hsvToRgb(36.7, 90, 95)).toStrictEqual({ r: 242, g: 158, b: 24 });
  });

  // Test converting a fully saturated color
  test('fully saturated color should result in no saturation', () => {
    expect(rgbToHsv(255, 0, 0)).toStrictEqual({ h: 0, s: 100, v: 100 });
    expect(hsvToRgb(0, 100, 100)).toStrictEqual({ r: 255, g: 0, b: 0 });
  });

  // Test converting a color where one RGB channel is max
  test('one channel at maximum should saturate the others', () => {
    expect(rgbToHsv(255, 0, 0)).toStrictEqual({ h: 0, s: 100, v: 100 });
    expect(hsvToRgb(0, 100, 100)).toStrictEqual({ r: 255, g: 0, b: 0 });
  });
});
