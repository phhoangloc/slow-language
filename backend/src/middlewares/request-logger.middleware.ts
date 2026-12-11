import morgan from "morgan";
import { logger } from "../config/logger.js";

/** One log line per request: METHOD url status content-length - response-time ms. */
export const requestLogger = morgan(
  ":method :url :status :res[content-length] - :response-time ms",
  {
    stream: {
      write: (line: string) => {
        logger.info(line.trim());
      },
    },
  },
);
