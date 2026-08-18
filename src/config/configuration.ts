export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  database: {
    url: process.env.DATABASE_URL,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  },
  upload: {
    dir: process.env.UPLOAD_DIR ?? './uploads',
    publicDir: process.env.PUBLIC_UPLOAD_DIR ?? './public-uploads',
  },
  ocr: {
    provider: process.env.OCR_PROVIDER ?? 'mock',
    googleVisionKeyFile: process.env.GOOGLE_VISION_KEY_FILE ?? '',
  },
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: parseInt(process.env.SMTP_PORT ?? '587', 10),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? 'FarmaSöz <no-reply@farmasoz.com>',
  },
  peerVerification: {
    threshold: parseInt(process.env.PEER_VERIFICATION_THRESHOLD ?? '5', 10),
    verifiersCount: parseInt(process.env.PEER_VERIFIERS_COUNT ?? '5', 10),
  },
});
