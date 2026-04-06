/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

const bEuSubMtNDaoimpl = require('../daos/daosimpls/B2bEuSubmsnsMeetingsDaosImpl');
const bEuSubMtNDao = require('../daos/EuSubmsnsMeetingsDaos');
const bEuSubMtSrvcImpl = require('./srvcimpls/B2bEuSubmsnsMeetingsSrvcImpl');

const postEuSubMeetingsCreate = (reqBody, tData, callback) => {
  const data = bEuSubMtNDaoimpl.b2bSubMeetingsData(reqBody, tData);
  bEuSubMtNDao.postEuSubMeetingsCreate(data, resObj => {
    if (resObj.status == '200') {
      const resData = resObj.resData.result;
      const cEamil = resData.euPrimary.split(':');
      callback(resObj);
      bEuSubMtSrvcImpl.sendMeetingLink(resObj.resData.result, cEamil[1], '', tData);
    } else callback(resObj);
  });
}

const postEuSubMeetingsList = (recordId, reqBody, tData, callback) => {
  const qry = bEuSubMtNDaoimpl.usrMtByStsQry(recordId, reqBody, tData.b2b);
  bEuSubMtNDao.postEuSubMeetingsList(qry, reqBody.pgNum, callback);
}

const putEuSubMeetingsReschedule = (recordId, reqBody, tData, callback) => {
  const qry = bEuSubMtNDaoimpl.usrMtQry(recordId,  reqBody, tData.b2b);
  const updObj = bEuSubMtNDaoimpl.setMtRscData(reqBody, tData);
  bEuSubMtNDao.updateEuSubMeetings(qry, updObj, resObj => {
    if (resObj.status == '200') {
      const resData = resObj.resData.result;
      const cEamil = resData.euPrimary.split(':');
      callback(resObj);
      bEuSubMtSrvcImpl.sendMeetingLink(resObj.resData.result, cEamil[1], 'Rescheduled', tData);
    } else callback(resObj);
  });
}

const putEuSubMeetingsStatusUpdate = (recordId, reqBody, tData, callback) => {
  const qry = bEuSubMtNDaoimpl.usrMtQry(recordId, reqBody, tData.b2b);
  const updObj = bEuSubMtNDaoimpl.setMtStatus(tData, reqBody);
  bEuSubMtNDao.updateEuSubMeetings(qry, updObj, resObj => {
    if (resObj.status == '200') {
      const resData = resObj.resData.result;
      const cEamil = resData.euPrimary.split(':');
      callback(resObj);
      bEuSubMtSrvcImpl.sendMeetingLink(resObj.resData.result, cEamil[1], '', tData);
    } else callback(resObj);
  });
}
module.exports = {
  postEuSubMeetingsCreate, postEuSubMeetingsList, putEuSubMeetingsReschedule, putEuSubMeetingsStatusUpdate
}