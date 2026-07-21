import mongoose from "mongoose";

// NOTE:
// Your codebase currently stores the schema in `Doseschema.js`.
// `doseController.js` imports `../models/Dose.js`, but that file was missing,
// causing ERR_MODULE_NOT_FOUND.
//
// This file re-exports the existing schema/model as `Dose`.

export { Dose } from "./Doseschema.js";

