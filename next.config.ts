import type { NextConfig } from "next";

/* The whole site is static files, so any host can serve it. When the shop needs
   a server, this line is what changes. */
const config: NextConfig = {
  output: "export",
  /* the badge would end up in screenshots */
  devIndicators: false,
};

export default config;
