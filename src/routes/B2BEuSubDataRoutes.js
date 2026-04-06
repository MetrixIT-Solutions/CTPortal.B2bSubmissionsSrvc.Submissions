/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

const b2bEuSubCtrl = require('../controllers/B2BEuSubCtrl');

module.exports.controller = (app) => {
  
  app.get('/ctpb2b/v1/eusr/submissions/update', b2bEuSubCtrl.getSubmissionData);
};
