/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

var {v4: uuidv4} = require('uuid');
const config = require('config');

const b2bEuSubmsnsDaos = require('../daos/B2bEuSubmsnsDaos');
const b2bEuSubmsnsDaosImpl = require('../daos/daosimpls/B2bEuSubmsnsDaosImpl');
const b2bEuSubmsnsSrvcImpl = require('./srvcimpls/B2bEuSubmsnsSrvcImpl');
const cs = require('./CommonSrvc');
const ApiCalls = require('../ApiCalls');
const awsS3bucket = require('../AwsS3Bucket');

const getB2bSubmsnsList = (reqBody, tData, callback) => {
  const obj = b2bEuSubmsnsDaosImpl.b2bSubmsnsListQuery(reqBody, tData);
  b2bEuSubmsnsSrvcImpl.getB2bSubmsnsListWithAsync(obj.matchQuery, obj.countQuery, reqBody, callback);
}

const postB2bSubmsnCreate = async (req, tData, callback) => {
  const body = JSON.parse(req.body.submsnData);
  const file = req.file || {};

  const id = req.file ? req.file.destination.split('files/')[1] : uuidv4();
  const uplRes = req.file ? await awsS3bucket.awsS3Upload(id) : false;
  uplRes && cs.dltFolder([req.file]);
  const prfPath = uplRes ? config.awsS3Bucket + config.awsS3Cklst + file.path.split('files')[1] : req.file ? config.apiHost + file.path : '';
  const obj = b2bEuSubmsnsDaosImpl.b2bSubmsnsCreateQuery(id, prfPath, body, tData.tokenData);
  b2bEuSubmsnsDaos.postB2bSubmsnCreate(obj.createObj, (resObj1) => {
    if (resObj1.status == '200') {
      b2bEuSubmsnsDaos.postB2bSubmsnCreate(obj.lfycObj, (resObj2) => { });
      const subStsData = b2bEuSubmsnsDaosImpl.subStsData(resObj1.resData.result, '', body.sNotes, tData.tokenData);
      b2bEuSubmsnsSrvcImpl.createSubStatusData(subStsData);
      if (body.prHr) {
        const pyrObj = b2bEuSubmsnsDaosImpl.payRateData(resObj1.resData.result, file, tData.tokenData);
        b2bEuSubmsnsDaos.postB2bSubmsnCreate(pyrObj, (resObj2) => { });
      }
      b2bEuSubmsnsSrvcImpl.sendEmailLink(body, resObj1.resData.result, tData.tokenData)
      const data = b2bEuSubmsnsDaosImpl.setVendorCreateObj(body, tData.tokenData);
      ApiCalls.createVendor(data, tData.ctpb2batoken, (err, resObj3) => {});
    } else {
      if (req.file) {
        const filesPath = [req.file];
        cs.dltFolder(filesPath);
      }
    }
    callback(resObj1);
  });
}

const getB2bSubmsnView = (id, tData, callback) => {
  const query = b2bEuSubmsnsDaosImpl.b2bSubmsnViewQuery(id, tData);
  b2bEuSubmsnsDaos.getB2bSubmsnView(query, callback)
}

const putB2bSubmsnStatusUpdate = (req, tData, callback) => {
  const query = b2bEuSubmsnsDaosImpl.b2bSubmsnViewQuery(req.params.recordid, tData);
  const upObj = b2bEuSubmsnsDaosImpl.putB2bSubmsnStatusUpdate(req.body, tData);
  b2bEuSubmsnsDaos.putEuSubmsnUpdate(query, upObj, callback);
}

const putB2bSubmsnUpdate = async (req, tData, callback) => {
  const file = req.file || {};
  const body = JSON.parse(req.body.submsnData);
  const uplRes = req.file ? await awsS3bucket.awsS3Upload(req.params.recordid) : false;
  const prfPath = uplRes ? config.awsS3Bucket + config.awsS3Cklst + file.path.split('files')[1] : req.file ? config.apiHost + file.path : '';
  uplRes &&  cs.dltFolder([req.file]);
  const query = b2bEuSubmsnsDaosImpl.b2bSubmsnViewQuery(req.params.recordid, tData.tokenData);
  const upObj = b2bEuSubmsnsDaosImpl.putB2bSubmsnUpdateObj(prfPath, body, tData.tokenData);
  b2bEuSubmsnsDaos.putEuSubmsnUpdate(query, upObj, (resObj) => {
    if(resObj.status == '200'){
      b2bEuSubmsnsSrvcImpl.updateSubmsnImage(req, resObj.resData.result);
      const data = b2bEuSubmsnsDaosImpl.setVendorCreateObj(body, tData.tokenData);
      ApiCalls.createVendor(data, tData.ctpb2batoken, (err, resObj3) => {});
      const subStsData = b2bEuSubmsnsDaosImpl.subStsData(resObj.resData.result, 'Resubmitted', 'Submission modified', tData.tokenData);
      b2bEuSubmsnsSrvcImpl.createSubStatusData(subStsData);
      setHistory(resObj.resData.result, file, {subAppr: 'Resubmitted', sNotes: body.sNotes, status: resObj.resData.result.sStatus}, tData.tokenData);
    } else {
      if (req.file) {
        const filesPath = [req.file];
        cs.dltFolder(filesPath);
      }
    }
    callback(resObj);
  });

}

const putB2bSubmsnsShlstStsUpdate = async (req, tData, callback) => {
  const reqBody = JSON.parse(req.body.submsnData);
  const file = req.file || {};
  const uplRes = req.file ? await awsS3bucket.awsS3Upload(req.params.recordid) : false;
  uplRes && cs.dltFolder([req.file]);
  const prfPath = req.file ? b2bEuSubmsnsDaosImpl.setIconObj(file, uplRes) : '';
  const qry = b2bEuSubmsnsDaosImpl.getSubQry(req.params.recordid, tData.b2b);
  const uObj = b2bEuSubmsnsDaosImpl.updateSubStatus(reqBody, prfPath, tData);
  b2bEuSubmsnsDaos.putEuSubmsnUpdate(qry, uObj, resObj => {
    if (resObj.status == '200') {
      const subLfcData = b2bEuSubmsnsDaosImpl.submissionData(resObj.resData.result, tData);
      b2bEuSubmsnsDaos.postB2bSubmsnCreate(subLfcData, resObj => {});
      const subStsData = b2bEuSubmsnsDaosImpl.subStsData(resObj.resData.result, reqBody.subAppr, reqBody?.subAppr ? reqBody.vrfyNts : reqBody.sNotes, tData);
      b2bEuSubmsnsSrvcImpl.createSubStatusData(subStsData);
      setHistory(resObj.resData.result, file, reqBody, tData);
      b2bEuSubmsnsSrvcImpl.sendCustNotification(resObj.resData.result, reqBody);
      callback(resObj);
    } else {
      if (req.file) {
        const filesPath = [req.file];
        cs.dltFolder(filesPath);
        callback(resObj);
      } else callback(resObj);
    }
  });
}

const putB2bSubmsnsPhrUpdate = async(req, tData, callback) => {
  const reqBody = JSON.parse(req.body.submsnData);
  const file = req.file || {};
  const uplRes = req.file ? await awsS3bucket.awsS3Upload(req.params.recordid) : false;
  uplRes && cs.dltFolder([req.file]);
  const prfPath = req.file ? b2bEuSubmsnsDaosImpl.setIconObj(file, uplRes) : '';
  const qry = b2bEuSubmsnsDaosImpl.getSubQry(req.params.recordid, tData.b2b);
  const uObj = b2bEuSubmsnsDaosImpl.updateSubPhr(reqBody, prfPath, tData);
  b2bEuSubmsnsDaos.putEuSubmsnUpdate(qry, uObj, resObj => {
    if (resObj.status == '200') {
      const subLfcData = b2bEuSubmsnsDaosImpl.submissionData(resObj.resData.result, tData);
      b2bEuSubmsnsDaos.postB2bSubmsnCreate(subLfcData, resObj => {});
      const pyrObj = b2bEuSubmsnsDaosImpl.payRateData(resObj.resData.result, file, tData);
      b2bEuSubmsnsDaos.postB2bSubmsnCreate(pyrObj, (resObj2) => { });
      callback(resObj);
    } else {
      if (req.file) {
        const filesPath = [req.file];
        cs.dltFolder(filesPath);
        callback(resObj);
      } else callback(resObj);
    }  
  });
}

const getB2bSubmsnsHistoryList = (recordId, tData, callback) => {
  const qry = b2bEuSubmsnsDaosImpl.sublcQry(recordId, tData.b2b);
  b2bEuSubmsnsDaos.getB2bSubmsnsStsHistoryList(qry, callback);
}

const getB2bSubmsnsHistoryView = (recordId, tData, callback) => {
  const qry = b2bEuSubmsnsDaosImpl.b2bSubmsnViewQuery(recordId, tData);
  b2bEuSubmsnsDaos.getB2bSubmsnsHistoryView(qry, callback);
}

const getB2bSubmsnseUsrView = (recordId, tData, callback) => {  
  const qry = b2bEuSubmsnsDaosImpl.b2bSubmsnUsrView(recordId, tData);  
  b2bEuSubmsnsDaos.getB2bSubmsnView(qry, callback);
}

const postB2bSubmsnsPayrateHstry = (reqBody, tData, callback) => {
  const qry = b2bEuSubmsnsDaosImpl.b2bpayRtHstQry(reqBody, tData);
  b2bEuSubmsnsDaos.postB2bSubmsnsPayrateHstry(qry, callback);
}

const postB2bSubmsnPriCreate = (id, reqBody, tData, callback) => {
  const updtObj = b2bEuSubmsnsDaosImpl.setPrtQuery(id, reqBody, tData);
  b2bEuSubmsnsDaos.putEuSubmsnUpdate(updtObj.query, updtObj.setPrtObj, callback);
}

const putB2bSubmsnsProfileUpdate = (reqBody, tData, callback) => {
  const qryObj = b2bEuSubmsnsDaosImpl.setSubUpdateQuery(reqBody, tData);
  b2bEuSubmsnsDaos.allSubMissionData(qryObj.query, qryObj.updateObj, callback);
}

module.exports = {
  getB2bSubmsnsList, postB2bSubmsnCreate, getB2bSubmsnView, putB2bSubmsnStatusUpdate, putB2bSubmsnUpdate, putB2bSubmsnsShlstStsUpdate, putB2bSubmsnsPhrUpdate, getB2bSubmsnsHistoryList, getB2bSubmsnsHistoryView,
  getB2bSubmsnseUsrView, postB2bSubmsnsPayrateHstry, postB2bSubmsnPriCreate, putB2bSubmsnsProfileUpdate
};

const setHistory = (resObj, file, reqBody, tData) => {
  if (reqBody.isPrChg) {
    const pyrObj = b2bEuSubmsnsDaosImpl.payRateData(resObj, file, tData);
    b2bEuSubmsnsDaos.postB2bSubmsnCreate(pyrObj, (resObj2) => { });
  }
  if(reqBody.subAppr && (reqBody.subAppr == 'Submission Approved' || reqBody.subAppr == 'Resubmitted')) {
    setTimeout(() => {
      const subStsData = b2bEuSubmsnsDaosImpl.subStsData(resObj, reqBody.subAppr, reqBody.sNotes || 'N/A', tData);
      b2bEuSubmsnsSrvcImpl.createSubStatusData({...subStsData, _id: uuidv4(), sStatus: reqBody.status});
    }, 1100);
  }
}
