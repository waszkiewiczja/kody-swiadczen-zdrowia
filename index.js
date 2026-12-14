import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { register } from "./register.js";

export default definePluginEntry({
  id: "kody-nfz",
  name: "Kody świadczeń NFZ i CeZ",
  description: "Offline lookup of NFZ benefit and CeZ specialty codes.",
  register,
});
