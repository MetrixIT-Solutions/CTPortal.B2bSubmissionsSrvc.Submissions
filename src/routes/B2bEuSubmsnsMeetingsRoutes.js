/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by SkillworksIT <contact@skillworksit.com>, Aug 2024
 */

const bEuSubMtCtrl = require('../controllers/B2bSubmsnsMeetingsCtrl');

module.exports.controller = (app) => {

  app.post('/ctpb2b/v1/eusr/sub/meetings/create', bEuSubMtCtrl.postEuSubMeetingsCreate);
  app.post('/ctpb2b/v1/eusr/sub/meetings/list/:recordId', bEuSubMtCtrl.postEuSubMeetingsList);
  app.put('/ctpb2b/v1/eusr/sub/meetings/reschedule/:recordId', bEuSubMtCtrl.putEuSubMeetingsReschedule);
  app.put('/ctpb2b/v1/eusr/sub/meetings/status-update/:recordId', bEuSubMtCtrl.putEuSubMeetingsStatusUpdate);

};