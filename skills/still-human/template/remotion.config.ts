import { Config } from '@remotion/cli/config';
Config.setChromiumOpenGlRenderer('angle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709'); // without it the file is tagged full-range yuvj420p
Config.setOverwriteOutput(true);
