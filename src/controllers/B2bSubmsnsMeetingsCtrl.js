/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by SkillworksIT <contact@skillworksit.com>, Aug 2024
 */

const util = require('../lib/util');
const tokens = require('../tokens');
const bEuSubMtSrvc = require('../services/B2bEuSubmsnsMeetingsSrvc');
const bEuSubCv = require('./apiVldns/B2bEuSubmsnsMeetingsCtrlVldns');

const postEuSubMeetingsCreate = (req, res) => {
  const vds = bEuSubCv.euSubCrtVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = bEuSubCv.tokenVldn(tData);
      if (tv.flag) {
        bEuSubMtSrvc.postEuSubMeetingsCreate(req.body, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else util.sendApiRes(res, tv.result);
    });
  } else util.sendApiRes(res, vds.result);
}

const postEuSubMeetingsList = (req, res) => {
  const vds = bEuSubCv.euSubListVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = bEuSubCv.tokenVldn(tData);
      if (tv.flag) {
        bEuSubMtSrvc.postEuSubMeetingsList(req.params.recordId, req.body, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else util.sendApiRes(res, tv.result);
    });
  } else util.sendApiRes(res, vds.result);
}

const putEuSubMeetingsReschedule = (req, res) => {
  const vds = bEuSubCv.euSubRscVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = bEuSubCv.tokenVldn(tData);
      if (tv.flag) {
        bEuSubMtSrvc.putEuSubMeetingsReschedule(req.params.recordId, req.body, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else util.sendApiRes(res, tv.result);
    });
  } else util.sendApiRes(res, vds.result);
}

const putEuSubMeetingsStatusUpdate = (req, res) => {
  const vds = bEuSubCv.euSubStsUpdateVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = bEuSubCv.tokenVldn(tData);
      if (tv.flag) {
        bEuSubMtSrvc.putEuSubMeetingsStatusUpdate(req.params.recordId, req.body, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else util.sendApiRes(res, tv.result);
    });
  } else util.sendApiRes(res, vds.result);
}

module.exports = {
  postEuSubMeetingsCreate, postEuSubMeetingsList, putEuSubMeetingsReschedule, putEuSubMeetingsStatusUpdate
};
