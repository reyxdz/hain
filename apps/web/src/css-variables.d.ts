import "react";

declare module "react" {
  /** Lets `style` set our CSS variables. */
  interface CSSProperties {
    [variable: `--${string}`]: string;
  }
}
