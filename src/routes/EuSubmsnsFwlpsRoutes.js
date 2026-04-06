/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

const euSubFwlsCtrl = require('../controllers/EuSubmsnsFlwupsCtrl');

module.exports.controller = (app) => {

  app.post('/ctpb2b/v1/end/users/submissions/followup/create', euSubFwlsCtrl.euSubFwlsCreate);
  app.get('/ctpb2b/v1/end/users/submissions/followup/list/:subId', euSubFwlsCtrl.euSubFwlsList);
  app.put('/ctpb2b/v1/end/users/submissions/followup/update/:recordId', euSubFwlsCtrl.euSubFwlsUpdate);

}