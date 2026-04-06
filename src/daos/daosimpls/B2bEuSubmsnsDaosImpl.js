/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

const fs = require('fs');
const config = require('config');
var {v4: uuidv4} = require('uuid');

const cs = require('../../services/CommonSrvc');
const { uType, status } = require('../../consts/B2bEuSubmsnsConsts.json');
const bEuSubmsns = require('../../schemas/B2BEuSubmissions');
const bEuSubmsnsLcs = require('../../schemas/B2BEuSubmissionsLcs');
const bEuPayRate = require('../../schemas/B2BEuSubmissionPayRates');

const b2bSubmsnsListQuery = (reqBody, tData) => {
  return setListQuery(reqBody, tData);
}

const b2bSubmsnsCreateQuery = (id, prfPath, reqBody, tData) => {
  const cObj = setCreateSubmsnData(id, prfPath, reqBody, tData);
  const createObj = new bEuSubmsns(cObj);
  const lcObj = { ...cObj, submission: cObj._id };
  const lfycObj = new bEuSubmsnsLcs(lcObj);
  return { createObj, lfycObj };
}

const b2bSubmsnViewQuery = (_id, tData) => {
  return { delFlag: false, _id, b2b: tData.b2b }
}

const putB2bSubmsnStatusUpdate = (reqBody, tData) => {
  const curUtc = cs.currUTCObj();
  return {
    intrw: reqBody.intrw,
    intrwId: reqBody.intrwId,
    sStatus: reqBody.status,
    uuType: uType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr,
  }
}

const putB2bSubmsnUpdateObj = (prfPath, reqBody, tData) => {
  return setSubmsnUpdateData(prfPath, reqBody, tData);
}

const getSubQry = (_id, b2b) => {
  return {delFlag: false, b2b, _id};
}

const updateSubStatus = (reqBody, prfPath, tData) => {
  const curUtc = cs.currUTCObj();
  const vrfObj = reqBody?.subAppr == 'Submission Approved' ? {
    isVrfd: reqBody.isVrfd || false,
    vrfyNts: reqBody.vrfyNts || ''
  } : {};
  const prObj = reqBody.prHr ? {
    prHr: reqBody.prHr,
    prNotes: reqBody.prNotes,
    prfPath
  } : {};
  return {
    sStatus: reqBody.status,
    sNotes: reqBody.sNotes,
    ...vrfObj,
    ...prObj,
    uuType: uType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr
  };
}

const setIconObj = (file, isAws) => {
  const path = isAws ? config.awsS3Bucket + config.awsS3Cklst + file.path.split('files')[1] : file.path ? config.apiHost + file.path : ''
  return path;
}

const submissionData = (data, tData) => {
  const cObj = setSubmissionData(data, tData);
  return new bEuSubmsnsLcs(cObj);
}

const updateSubPhr = (reqBody, prf, tData) => {
  const prfPath = prf ? {prfPath: prf} : {};
  const curUtc = cs.currUTCObj();
  return {
    prHr: reqBody.prHr,
    prNotes: reqBody.prNotes,
    ...prfPath,
    uuType: uType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr
  };
}

const sublcQry = (submission, b2b) => {
  return {delFlag: false, submission, b2b};
}

const setVendorCreateObj = (reqBody, tData) => {
  return setVendorData(reqBody, tData);
}

const b2bSubmsnUsrView = (id, tData) => {
  return { euUser: id, delFlag: false, b2b: tData.b2b };
}

const payRateData = (body, file, tData) => {
  const data = setPayRateData(body, file, tData);
  return new bEuPayRate(data);
}

const b2bpayRtHstQry = (reqBody, tData) => {
  return {delFlag: false, b2b: tData.b2b, submission: reqBody.submission, euUser: reqBody.euUser };
}

const subStsData = (reqBody, subAppr, sNotes, tData) => {
  return setSubStsData(reqBody, subAppr, sNotes, tData);
}

const setPrtQuery = (_id, reqBody, tData) => {
  const curUtc = cs.currUTCObj();
  const query = { _id, delFlag: false, b2b: tData.b2b };
  const setPrtObj = {
    priority: reqBody.priority,
    uuType: uType, uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr
  };
  return { query, setPrtObj };
}
  
const setSubUpdateQuery = (reqBody, tData) => {
  const curUtc = cs.currUTCObj();
  const query = { 'ua._id': reqBody._id, delFlag: false, b2b: tData.b2b };

  const repObj = (reqBody?.userRole && reqBody?.emID) ? {'ua.$.role': reqBody.userRole,
    'ua.$.emID': reqBody.emID,
    'ua.$.refUID': reqBody.refUID,
    'ua.$.primary': reqBody.myPrimary} : {};

  const updateObj = {
    $set: { 
      'ua.$.name': reqBody.name, 
      'ua.$.mobCcNum': reqBody.mobCcNum,
      'ua.$.deskCcNum': reqBody.descCcNum,
      'ua.$.deskNumExtn': reqBody.descExtnsn,
      ...repObj,
      
      uuType: uType, uUser: tData.iss,
      uuName: tData.fn + ' ' + tData.ln,
      uDate: curUtc.currUTCDtTm,
      uDtStr: curUtc.currUTCDtTmStr
      } 
  };
   return {query, updateObj};
}

module.exports = {
  b2bSubmsnsListQuery, b2bSubmsnsCreateQuery, b2bSubmsnViewQuery, putB2bSubmsnStatusUpdate, getSubQry, updateSubStatus, setIconObj, submissionData, updateSubPhr, sublcQry,
  putB2bSubmsnUpdateObj, setVendorCreateObj, b2bSubmsnUsrView, payRateData, b2bpayRtHstQry, subStsData, setPrtQuery, setSubUpdateQuery
}

const setListQuery = (reqBody, tData) => {
  const searchStr = reqBody.searchStr || '';
  const status = reqBody.status && reqBody.status.length ? { sStatus: { $in: reqBody.status } } : {};
  const accesD = tData.ut != 'Employee' ? [] : [{'pReports': tData.iss}];
  const filters = reqBody?.filters?.length ? [...reqBody.filters] : [];
  const andObj = (tData.ut == 'Employee' || reqBody?.filters?.length) ? {$and: [...accesD, ...filters]} : {};

  const matchQuery = {
    delFlag: false,
    b2b: tData.b2b,
    ...status, ...andObj,
    $or: [
      { 'euName': { $regex: searchStr, $options: 'i' } },
      { 'jobTitle': { $regex: searchStr, $options: 'i' } },
      { 'vName': { $regex: searchStr, $options: 'i' } },
      { 'subId': { $regex: searchStr, $options: 'i' } },
      { 'intrwId': { $regex: searchStr, $options: 'i' } },
    ]
  };
  const countQuery = [
    { $match: { delFlag: false, b2b: tData.b2b, ...andObj } },
    { $group: { _id: '$sStatus', count: { $sum: 1 } } }
  ];
  return { matchQuery, countQuery };
}

const setCreateSubmsnData = (_id, prfPath, reqBody, tData) => {
  const curUtc = cs.currUTCObj();
  const year = curUtc.currUTCYear - (curUtc.currUTCYear - 1);
  const day = curUtc.currUTCDayOfYear;
  const cuTmInScnds = curUtc.time;
  const name = reqBody.euName.split(' ');
  const fN = name.length ? name[0] : '';
  const lN = name.length > 1 ? name[1] : '';
  const subId = fN.charAt(0) + lN.charAt(0) + year + day + 'S' + cuTmInScnds;
  const b2bUsers = [{ _id: tData.iss, uName: tData.fn + ' ' + tData.ln, uRole: tData.ur }];
  return {
    _id,
    idSeq: {
      seq: curUtc.currUTCYear + curUtc.currUTCMnt + curUtc.currUTCDay,
      year: curUtc.currUTCYear,
      month: curUtc.currUTCMnt,
      day: curUtc.currUTCDay
    },
    euUser: reqBody.euUser,
    euName: reqBody.euName,
    euPrimary: reqBody.euPrimary,
    lead: reqBody.lead,
    leadId: reqBody.leadId,
    euUser: reqBody.euUser,
    euName: reqBody.euName,
    euRefID: reqBody.euRefID,
    intrw: reqBody.intrw || '',
    intrwId: reqBody.intrwId || '',
    b2b: tData.b2b,
    b2bName: tData.bn,
    b2bCode: tData.bc,

    org: reqBody.org || '',
    orgName: reqBody.orgName || '',
    orgCode: reqBody.orgCode || '',
    obId: reqBody.obId || '',
    obName: reqBody.obName || '',
    obCode: reqBody.obCode || '',
    team: reqBody.team || '',
    tName: reqBody.tName || '',
    tCode: reqBody.tCode || '',

    b2bUser: tData.iss,
    b2buName: tData.fn + ' ' + tData.ln,
    b2buRole: tData.ur,
    b2bUsers,

    pReports: reqBody.pReports || [],

    sDt: reqBody.sDt,
    sDtStr: reqBody.sDtStr,
    canName: reqBody.euName,
    canPhNum: reqBody.canPhNum,
    canEmail: reqBody.canEmail,
    jobTitle: reqBody.jobTitle,
    jobId: reqBody.jobId || '',
    jobDesc: reqBody.jobDesc || '',
    skills: reqBody.skills,

    sStatus: reqBody.sStatus,
    sNotes: reqBody.sNotes || '',
    jobLoc: reqBody.city,

    vType: reqBody.vType,
    vName: reqBody.vName,
    vCode: reqBody.vCode || '',
    vcPerson: reqBody.vcPerson,
    vcMobCc: reqBody.vcMobCc,
    vcMobNum: reqBody.vcMobNum,
    vcMobCcNum: reqBody.vcMobCcNum,
    vcEmail: reqBody.vcEmail,
    vClient: reqBody.vClient || '',
    pvipType: reqBody.pvipType || '',
    pvipName: reqBody.pvipName || '',
    pvipcPerson: reqBody.pvipcPerson || '',
    pvipcMobCc: reqBody.pvipcMobCc || '',
    pvipcMobNum: reqBody.pvipcMobNum || '',
    pvipcMobCcNum: reqBody.pvipcMobCcNum || '',
    pvipcEmail: reqBody.pvipcEmail || '',

    sBy: uType,
    subId,

    prHr: reqBody.prHr || '',
    prNotes: reqBody.prNotes || '',
    prfPath,

    sNotes: reqBody.sNotes || '',

    visaStatus: reqBody.visaStatus || '',
    tExp: reqBody.tExp || '',
    primSkills: reqBody.primSkills || '',
    wrkUrls: reqBody.wrkUrls || [],
    wrkAuthExpDtStr: reqBody.wrkAuthExpDtStr || '',
    usaNatID: reqBody.usaNatID || '',
    unidType: reqBody.unidType || '',
    unidExpDtStr: reqBody.unidExpDtStr || '',
    resState: reqBody.resState || '',
    resScode: reqBody.resScode || '',
    certificates: reqBody. certificates || [],

    hNum: reqBody.hNum || '',
    area: reqBody.area || '',
    zip: reqBody.zip || '',
    state: reqBody.state,
    sCode: reqBody.sCode,
    city: reqBody.city,
    cityCode: reqBody.cityCode || '',
    country: reqBody.country,
    cCode: reqBody.cCode,

    mVisaStatus: reqBody.mVisaStatus || '',  
    mEmail: reqBody.mEmail || '',
    mMobCc: reqBody.mMobCc || '',
    mMobNum: reqBody.mMobNum || '',
    mTexp: reqBody.mTexp || 0,
    mPrimSkills: reqBody.mPrimSkills || '',
    mCurrClient: reqBody.mCurrClient || '',
    mPrevClient: reqBody.mPrevClient || '',
    mWrkUrls: reqBody.mWrkUrls || [],
    mWrkAuthExpDtStr: reqBody.mWrkAuthExpDtStr || '',
    mUsaNatID: reqBody.mUsaNatID || '', 
    mUnidType: reqBody.mUnidType || '',
    mUnidExpDtStr: reqBody.mUnidExpDtStr || '',
    mState: reqBody.mState || '',
    mSCode: reqBody.mSCode || '',
    mJobTitle: reqBody.mJobTitle || '',
    mCertificates: reqBody.mCertificates || [],

    prBy: tData.iss, 
    prByName: tData.fn + ' ' + tData.ln, 
    prByrefUID: tData.uid, 
    prByPrimary: tData.mp, 

    ua: reqBody.ua,

    isVrfd: reqBody.isVrfd || false, 
    vrfyNts: reqBody.vrfyNts || '',  

    cuType: uType,
    cUser: tData.iss,
    cuName: tData.fn + ' ' + tData.ln,
    cDate: curUtc.currUTCDtTm,
    cDtStr: curUtc.currUTCDtTmStr,
    uuType: uType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr,
  }
}

const setSubmsnUpdateData = (prfPath, reqBody, tData) => {
  const curUtc = cs.currUTCObj();
  return {

    sDt: reqBody.sDt,
    sDtStr: reqBody.sDtStr,
    jobTitle: reqBody.jobTitle,
    jobId: reqBody.jobId || '',
    jobDesc: reqBody.jobDesc || '',
    skills: reqBody.skills,

    sNotes: reqBody.sNotes || '',
    jobLoc: reqBody.city,

    vType: reqBody.vType,
    vName: reqBody.vName,
    vCode: reqBody.vCode || '',
    vcPerson: reqBody.vcPerson,
    vcMobCc: reqBody.vcMobCc,
    vcMobNum: reqBody.vcMobNum,
    vcMobCcNum: reqBody.vcMobCcNum,
    vcEmail: reqBody.vcEmail,
    vClient: reqBody.vClient || '',
    pvipType: reqBody.pvipType || '',
    pvipName: reqBody.pvipName || '',
    pvipcPerson: reqBody.pvipcPerson || '',
    pvipcMobCc: reqBody.pvipcMobCc || '',
    pvipcMobNum: reqBody.pvipcMobNum || '',
    pvipcMobCcNum: reqBody.pvipcMobCcNum || '',
    pvipcEmail: reqBody.pvipcEmail || '',

    // prHr: reqBody.prHr || '',
    // prNotes: reqBody.prNotes || '',
    // ...prfPath,

    sNotes: reqBody.sNotes || '',

    hNum: reqBody.hNum || '',
    area: reqBody.area || '',
    zip: reqBody.zip || '',
    state: reqBody.state,
    sCode: reqBody.sCode,
    city: reqBody.city,
    cityCode: reqBody.cityCode || '',
    country: reqBody.country,
    cCode: reqBody.cCode,

    isVrfd: reqBody.isVrfd || false, 
    vrfyNts: reqBody.vrfyNts || '',  

    uuType: uType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr,
  }
}

const setSubmissionData = (data, tData) => {
  const curUtc = cs.currUTCObj();

  return {
    _id: uuidv4(),
    idSeq: data.idSeq,

    submission: data._id,
    euUser: data.euUser,
    euName: data.euName,
    euUser: data.euUser,
    euName: data.euName,
    euPrimary: data.euPrimary,
    euRefID: data.euRefID,
    lead: data.lead,
    leadId: data.leadId,
    intrw: data.intrw || '',
    intrwId: data.intrwId || '',
    b2b: data.b2b,
    b2bName: data.b2bName,
    b2bCode: data.b2bCode,
    org: data.org || '',
    orgName: data.orgName || '',
    orgCode: data.orgCode || '',
    obId: data.obId || '',
    obName: data.obName || '',
    obCode: data.obCode || '',
    team: data.team || '',
    tName: data.tName || '',
    tCode: data.tCode || '',
    b2bUser: data.b2bUser,
    b2buName: data.b2buName,
    b2buRole: data.b2buRole,
    b2bUsers: data.b2bUsers,
    pReports: data.pReports,
    sDt: data.sDt,
    sDtStr: data.sDtStr,
    canName: data.canName,
    canPhNum: data.canPhNum,
    canEmail: data.canEmail,
    jobTitle: data.jobTitle,
    jobId: data.jobId || '',
    jobDesc: data.jobDesc || '',
    skills: data.skills,
    sStatus: data.sStatus,
    sNotes: data.sNotes || '',
    jobLoc: data.jobLoc,
    vType: data.vType,
    vName: data.vName,
    vCode: data.vCode || '',
    vcPerson: data.vcPerson,
    vcMobCc: data.vcMobCc,
    vcMobNum: data.vcMobNum,
    vcMobCcNum: data.vcMobCcNum,
    vcEmail: data.vcEmail,
    vClient: data.vClient || '',
    sBy: data.sBy,
    subId: data.subId,
    prHr: data.prHr || '',
    prNotes: data.prNotes || '',
    prfPath: data.prfPath || '',

    hNum: data.hNum || '',
    area: data.area || '',
    zip: data.zip || '',
    state: data.state,
    sCode: data.sCode,
    city: data.city,
    cityCode: data.cityCode || '',
    country: data.country,
    cCode: data.cCode,

    mVisaStatus: data.mVisaStatus,  
    mEmail: data.mEmail,
    mMobCc: data.mMobCc,
    mMobNum: data.mMobNum,
    mTexp: data.mTexp,
    mPrimSkills: data.mPrimSkills,
    mCurrClient: data.mCurrClient,
    mPrevClient: data.mPrevClient,
    mWrkUrls: data.mWrkUrls,
    mWrkAuthExpDtStr: data.mWrkAuthExpDtStr,
    mUsaNatID: data.mUsaNatID, 
    mUnidType: data.mUnidType,
    mUnidExpDtStr: data.mUnidExpDtStr,
    mState: data.mState,
    mSCode: data.mSCode,
    mJobTitle: data.mJobTitle,
    mCertificates: data.mCertificates,

    prBy: data.prBy, 
    prByName: data.prByName, 
    prByrefUID: data.prByrefUID, 
    prByPrimary: data.prByPrimary, 

    ua: data.ua,

    isVrfd: data.isVrfd, 
    vrfyNts: data.vrfyNts, 

    cuType: uType,
    cUser: tData.iss,
    cuName: tData.fn + ' ' + tData.ln,
    cDate: curUtc.currUTCDtTm,
    cDtStr: curUtc.currUTCDtTmStr,
    uuType: uType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr
  };
}

const setVendorData = (reqBody, tData) => {
  const curUtc = cs.currUTCObj();

  return {
    _id: uuidv4(),
    idSeq: {
      seq: curUtc.currUTCYear + curUtc.currUTCMnt + curUtc.currUTCDay,
      year: curUtc.currUTCYear,
      month: curUtc.currUTCMnt,
      day: curUtc.currUTCDay
    },

    b2b: tData.b2b,
    b2bName: tData.bn,
    b2bCode: tData.bc,

    org: reqBody.org || '',
    orgName: reqBody.orgName || '',
    orgCode: reqBody.orgCode || '',
    obId: reqBody.obId || '',
    obName: reqBody.obName || '',
    obCode: reqBody.obCode || '',
    team: reqBody.team || '',
    tName: reqBody.tName || '',
    tCode: reqBody.tCode || '',

    vType: reqBody.vType,
    vName: reqBody.vName,
    vCode: reqBody.vName,
    vcPerson: reqBody.vcPerson,
    vcMobCc: reqBody.vcMobCc,
    vcMobNum: reqBody.vcMobNum,
    vcMobCcNum: reqBody.vcMobCcNum,
    vcEmail: reqBody.vcEmail,
    vStatus: status,
    vClient: reqBody.vClient || '',
    pvipType: reqBody.pvipType || '',
    pvipName: reqBody.pvipName || '',
    pvipcPerson: reqBody.pvipcPerson || '',
    pvipcMobCc: reqBody.pvipcMobCc || '',
    pvipcMobNum: reqBody.pvipcMobNum || '',
    pvipcMobCcNum: reqBody.pvipcMobCcNum || '',
    pvipcEmail: reqBody.pvipcEmail || '',

    cuType: uType,
    cUser: tData.iss,
    cuName: tData.fn + ' ' + tData.ln,
    cDate: curUtc.currUTCDtTm,
    cDtStr: curUtc.currUTCDtTmStr,
    uuType: uType,
    uUser: tData.iss,
    uuName: tData.fn + ' ' + tData.ln,
    uDate: curUtc.currUTCDtTm,
    uDtStr: curUtc.currUTCDtTmStr
  }
}

const setPayRateData = (body,file, tData) => {
  const curUtc = cs.currUTCObj();

  return {
    _id: uuidv4(),
    submission: body._id,
    subId: body.subId,
    euUser: body.euUser,
    euName: body.euName,
    euPrimary: body.euPrimary,
    euRefID: body.euRefID,
    b2b: body.b2b,
    b2bName: body.b2bName,
    b2bCode: body.b2bCode,
    org: body.org,
    orgName: body.orgName,
    orgCode: body.orgCode,

    prHr: body.prHr,
    prNotes: body.prNotes,
    prFile: file.filename || '',
    prfActual: file.originalname || '',
    prfPath: body.prfPath,

    cuType: uType,
    cUser: tData.iss,
    cuName: tData.fn + ' ' + tData.ln,
    cuRefID: tData.uid,
    cuRole: tData.ur,
    cDate: curUtc.currUTCDtTm,
    cDtStr: curUtc.currUTCDtTmStr
  };
}

const setSubStsData = (body, subAppr, sNotes, tData) => {
  const curUtc = cs.currUTCObj();

  return {
    _id: uuidv4(),
    submission: body._id,
    subId: body.subId,
    euUser: body.euUser,
    euName: body.euName,
    euPrimary: body.euPrimary,
    euRefID: body.euRefID,
    lead: body.lead,
    leadId: body.leadId,
    intrw: body.intrw,
    intrwId: body.intrwId,
    b2b: body.b2b,
    b2bName: body.b2bName,
    b2bCode: body.b2bCode,
    org: body.org,
    orgName: body.orgName,
    orgCode: body.orgCode,

    sDt: body.sDt,
    sDtStr: body.sDtStr,
    canName: body.canName,
    canPhNum: body.canPhNum,
    canEmail: body.canEmail,
    jobTitle: body.jobTitle,
    jobId: body.jobId,
    jobDesc: body.jobDesc,
    skills: body.skills,

    sStatus: subAppr || body.sStatus,
    sNotes,
    jobLoc: body.jobLoc,

    isVrfd: body.isVrfd,
    vrfyNts: body.vrfyNts,
    isVrfdOfs: body.isVrfdOfs,
    vrfyNtsOfs: body.vrfyNtsOfs,

    cuType: uType,
    cUser: tData.iss,
    cuName: tData.fn + ' ' + tData.ln,
    cuRefID: tData.uid,
    cuRole: tData.ur,
    cDate: curUtc.currUTCDtTm,
    cDtStr: curUtc.currUTCDtTmStr
  }
}
