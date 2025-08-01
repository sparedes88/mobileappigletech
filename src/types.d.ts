// Custom type declarations to resolve compilation issues

declare module 'quill' {
  const Quill: any;
  export default Quill;
}

declare module 'quill-delta' {
  const Delta: any;
  export default Delta;
}

declare module 'cropperjs' {
  const Cropper: any;
  export default Cropper;
}

// Additional quill types for ngx-quill
declare module 'quill/core' {
  const QuillCore: any;
  export default QuillCore;
}

declare module 'quill/themes/snow' {
  const SnowTheme: any;
  export default SnowTheme;
}

declare module 'quill/themes/bubble' {
  const BubbleTheme: any;
  export default BubbleTheme;
}
