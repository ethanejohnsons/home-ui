import type { Plugin } from 'vite'

/** Hands out home-ui-theme.js (with `all`, every file of the kit) under `at`, while developing and in the build. */
export default function homeUi(options?: { at?: string; all?: boolean }): Plugin
