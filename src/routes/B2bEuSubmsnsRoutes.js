/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

const b2bEuSubmnsCtrl = require('../controllers/B2bEuSubmsnsCtrl');

module.exports.controller = (app) => {

  app.get('/', b2bEuSubmnsCtrl.apiServerStatus);

  app.post('/ctpb2b/v1/eusr/submissions/list', b2bEuSubmnsCtrl.getB2bSubmsnsList);
  app.post('/ctpb2b/v1/eusr/submission/create', b2bEuSubmnsCtrl.postB2bSubmsnCreate);
  app.get('/ctpb2b/v1/eusr/submission/view/:recordid', b2bEuSubmnsCtrl.getB2bSubmsnView);
  app.put('/ctpb2b/v1/eusr/submission/status/update/:recordid', b2bEuSubmnsCtrl.putB2bSubmsnStatusUpdate);
  app.put('/ctpb2b/v1/eusr/submission/update/:recordid/:imgid', b2bEuSubmnsCtrl.putB2bSubmsnUpdate);
  app.put('/ctpb2b/v1/eusr/submissions/shortlisted/status/update/:recordid', b2bEuSubmnsCtrl.putB2bSubmsnsShlstStsUpdate);
  app.put('/ctpb2b/v1/eusr/submissions/per/hour/rate/update/:recordid', b2bEuSubmnsCtrl.putB2bSubmsnsPhrUpdate);
  app.get('/ctpb2b/v1/eusr/submissions/history/list/:recordid', b2bEuSubmnsCtrl.getB2bSubmsnsHistoryList);
  app.get('/ctpb2b/v1/eusr/submissions/history/view/:recordid', b2bEuSubmnsCtrl.getB2bSubmsnsHistoryView);
  app.get('/ctpb2b/v1/eusr/submissions/eusr/view/:recordid', b2bEuSubmnsCtrl.getB2bSubmsnseUsrView);
  app.post('/ctpb2b/v1/eusr/submissions/pay/rate/history', b2bEuSubmnsCtrl.postB2bSubmsnsPayrateHstry);

  app.post('/ctpb2b/v1/eusr/submissions/priority/create/:id', b2bEuSubmnsCtrl.postB2bSubmsnPriCreate);

  app.put('/ctpb2b/v1/eusr/profile/submissions/update', b2bEuSubmnsCtrl.putB2bSubmsnsProfileUpdate);

};
