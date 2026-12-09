export function getQrOptions({ payload, foreground, background, dotStyle, cornerStyle, size, logo }) {
  return {
    width: size,
    height: size,
    type: "svg",
    data: payload,
    image: logo || undefined,
    margin: 4,
    qrOptions: { errorCorrectionLevel: logo ? "H" : "M" },
    imageOptions: {
      saveAsBlob: true,
      hideBackgroundDots: true,
      imageSize: 0.2,
      margin: 4,
    },
    dotsOptions: { color: foreground, type: dotStyle },
    cornersSquareOptions: { color: foreground, type: cornerStyle },
    cornersDotOptions: { color: foreground, type: "dot" },
    backgroundOptions: { color: background },
  };
}
