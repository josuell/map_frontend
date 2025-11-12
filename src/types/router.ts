import type { Component } from "@vue/runtime-core";

export interface Router {
  path: string;
  name: string;
  component: Component;
}
