/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

const async = require('async');
var { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const config = require('config');
const moment = require('moment');
const cs = require('../../services/CommonSrvc');

const ApiCalls = require('../../ApiCalls');
const b2bEuSubmsnsDaos = require('../../daos/B2bEuSubmsnsDaos');
const SetRes = require('../../SetRes');
const logger = require('../../lib/logger');
const bEuSubmsnsLcs = require('../../schemas/B2BEuSubmissionsLcs');
const bEuSubStsLc = require('../../schemas/B2BEuSubmissionsStsLcs');
const mail = require('../../../config/mail');

const getB2bSubmsnsListWithAsync = (matchQuery, countQuery, reqBody, callback) => {
  async.parallel([
    function (cb1) {
      b2bEuSubmsnsDaos.getB2bSubmsnsList(matchQuery, reqBody, (resObj1) => {
        cb1(null, resObj1.resData.result);
      });
    },
    function (cb2) {
      b2bEuSubmsnsDaos.submsnsAggregateQuery(countQuery, (resObj2) => {
        cb2(null, resObj2.resData.result);
      });
    },
  ], function (err, result) {
    if (err) {
      logger.error('There was an Un-known Error occured in daos/B2bEuSumsnsSrvcImpls.js' + 'at getB2bSubmsnsListWithAsync:' + err);
    }
    let resArr = {}
    if (result) {
      resArr = { submsnsListCount: result[0].submsnsListCount, submsnsList: result[0].submsnsList, submsnsCountByStatus: result[1] }
    } else {
      resArr = { submsnsListCount: result[0].submsnsListCount, submsnsList: result[0].submsnsList, submsnsCountByStatus: result[1] };
    }
    callback(SetRes.successRes(resArr));
  });
}

const updateSubmsnImage = (req, resData) => {
  const reqBody = JSON.parse(req.body.submsnData);
  const pathData = reqBody.iPath ? reqBody.iPath.split(config.apiHost) : '';
  const path = pathData.length ? pathData[1] : '';
  if (req.file) {
    if (fs.existsSync(path))
      fs.unlink(path, (err) => {
        err && logger.error('Un-Known Error in services/B2bEuSumsnsSrvcImpls.js, at updateSubmsnImage - fs.unlink:' + err);
      });
  } else if (!reqBody.iconPath && reqBody.iPath) {
    const folderData = path.split(req.params.imgid);
    const folder = folderData.length ? folderData[0] : ''
    const filesPath = [{ destination: folder + req.params.imgid }];
    cs.dltFolder(filesPath);
  }
  const data = Object.assign({}, resData.toObject());
  const data1 = { ...data, _id: uuidv4(), submission: resData._id };
  const crObj = new bEuSubmsnsLcs(data1);
  b2bEuSubmsnsDaos.postB2bSubmsnCreate(crObj, (resObj) => { });
}

const sendEmailLink = (reqBody, resData, tData) => {
  const recData = reqBody.ua && reqBody.ua.length ? reqBody.ua.find(item => (item.role == 'Recruiter')) : {};
  const recEmId = recData && recData._id ? recData.emID : '';
  const sdt = moment(reqBody.sDt).format('DD MMM, YYYY');
  let mailSub = `${tData.oc.toUpperCase()} - Submission - ${resData.subId}`;
  let mh = `<p>I hope this email finds you well.</p><p>I am writing to submit the profile of ${reqBody.euName} for the position of ${reqBody.jobTitle} at your esteemed organization. Below are the key details of the candidate:</p>`;
  let nm = `<p>Name: <b>${reqBody.euName}</b></p>`;
  let subDt = `<p>Submission Date: <b>${sdt}</b></p>`;
  let subId = `<p>Submission ID: <b>${resData.subId}</b></p>`;
  let jt = `<p>Job Title: <b>${reqBody.jobTitle}</b></p>`;
  let sk = `<p>Key Skills: <b>${reqBody.skills}</b></p>`;
  let lcn = `<p>Job location: <b>${reqBody.city}, ${reqBody.state}, ${reqBody.country}</b></p>`;
  let mcf = `<p>Please feel free to contact me ${recEmId} if you have any questions or need additional information.</p>`;
  let rg = `<p>Regards,</p><p><b>${resData.orgName || tData.bn}</b><p>`;
  const htmlContent1 = `${mh} ${nm} ${subDt} ${subId} ${jt} ${sk} ${lcn} ${mcf} ${rg}`
  sendSubMail(reqBody.canEmail, reqBody.euName, mailSub, htmlContent1, tData);
}

const createSubStatusData = (data) => {
  const createData = new bEuSubStsLc(data);
  b2bEuSubmsnsDaos.postB2bSubmsnCreate(createData, resObj => {})
}

const sendCustNotification = (resData, reqBody) => {
  const approve = Object.assign({}, resData.toObject());
  const approveData = {...approve, nMessage: 'Your submission('+approve.subId+') has been Approved, please check it.', nTitle: 'Submission Approved', nFrom: 'Submissions'};
  const rejectData = {...approve, nMessage: 'Your submission('+approve.subId+') has been Rejected, please check it.', nTitle: 'Submission Rejected', nFrom: 'Submissions'};
  const data = reqBody.status === 'Rejected' ? rejectData : approveData;
  (reqBody?.subAppr === 'Submission Approved') && ApiCalls.notificationCreate(data,  (err, resData) =>{});
}

module.exports = {
  getB2bSubmsnsListWithAsync, updateSubmsnImage, sendEmailLink, createSubStatusData, sendCustNotification
};

const sendSubMail = (email, name, mailSub, content, tData) => {
  let gr = `<p>Dear ${name},</b></p>`;
  const htmlContent = `${gr} ${content}`;
  const body = { org: tData.org, b2b: tData.b2b};
  ApiCalls.getSmtpDetails(body, (err, resObj) => {
    if (resObj && resObj.status == '200') {
      const data = resObj.resData.result;
      if(data.smtp && data.smtpPort && data.senderMail && data.senderMailPswd && data.from){
        const smtpData = { service: data.service, host: data.smtp, port: data.smtpPort, user: data.senderMail, pass: data.senderMailPswd, from: data.from };
        mail.sendEMail(email, mailSub, htmlContent, smtpData, resObj => {});
      } else {
        const smtpData = { service: 'gmail', host: config.smtp, port: config.smtpPort, user: config.senderMail, pass: config.senderMailPswd, from: config.from };
        mail.sendEMail(email, mailSub, htmlContent, smtpData, resObj => {});
      }
    } else {
      const smtpData = { service: 'gmail', host: config.smtp, port: config.smtpPort, user: config.senderMail, pass: config.senderMailPswd, from: config.from };
      mail.sendEMail(email, mailSub, htmlContent, smtpData, resObj => {});
    }
  });
}
