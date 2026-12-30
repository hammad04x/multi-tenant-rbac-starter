const getTimestamp = () => {
  const now = new Date();
  const pad = (n) => (n < 10 ? "0" + n : n);
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
};

export const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();
  let logged = false;

  const logRequest = () => {
    if (logged) return;
    logged = true;

    const endTime = process.hrtime.bigint();
    const durationMs = (Number(endTime - startTime) / 1e6).toFixed(2);
    const status = res.statusCode;
    const method = req.method;
    const url = req.originalUrl || req.url;

    let statusColor = "\x1b[32m";
    if (status >= 500) statusColor = "\x1b[31m";
    else if (status >= 400) statusColor = "\x1b[33m";
    else if (status >= 300) statusColor = "\x1b[36m";

    const reset = "\x1b[0m";
    const gray = "\x1b[90m";
    const bold = "\x1b[1m";

    console.log(
      `${gray}[${getTimestamp()}]${reset} ${bold}${method}${reset} ${url} ${statusColor}${status}${reset} - ${gray}${durationMs}ms${reset}`
    );
  };

  res.on("finish", logRequest);
  res.on("close", logRequest);

  next();
};

export default requestLogger;
