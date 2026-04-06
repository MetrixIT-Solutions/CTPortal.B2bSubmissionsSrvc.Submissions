/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

    
const SetRes = require('../SetRes');
const B2BEuSubmissions = require('../schemas/B2BEuSubmissions');
const logger = require('../lib/logger');
var axios = require('axios');
const util = require('../lib/util');

const getSubmissionData = (req, res) => {
  const query = { delFlag: false };
  B2BEuSubmissions.find(query, {lead: 1}).sort({ cDtStr: -1 }).then((resObj) => {
    if (resObj && resObj.length > 0) {
      getLeadData(0, query, resObj, [], (resObj1) => {
        util.sendApiRes(res, resObj1);
      });
    } else {
     util.sendApiRes(res, resObj);
    }
  }).catch((error) => {
    logger.error('Un-known Error in daos/B2bEuSubmsnsDaos.js, at getSumissListData:' + error);
    const err = SetRes.unKnownErr([]);
    callback(err);
  });
}


  const updateSubmsnData = (data) => {
    return {
      team: data.team,
      tName: data.tName,
      tCode: data.tCode
    }
  }

const getLeadData = (i, query, subData, resData, callback) => {
  if (i < subData.length) {
    const leadId = subData[i].lead;
    geLeadData(leadId, (err, resObj) => {
      if (resObj.status == '200') {
        const q = {_id: subData[i]._id};
        const upObj = updateSubmsnData(resObj.resData.result);
        B2BEuSubmissions.findOneAndUpdate(q, upObj, { new: true }).then((resObj1) => {
          if (resObj1 && resObj1._id) {
            resData.push(upObj);
            getLeadData(i + 1, query, subData, resData, callback);
          } else {
            getLeadData(i + 1, query, subData, resData, callback);
          }
        }).catch((error) => {
          getLeadData(i + 1, query, subData, resData, callback);
          logger.error('Un-known Error in daos/B2bEuSubmsnsDaos.js, at putEuSubmsnUpdate:' + error);
        })
      } else getLeadData(i + 1, query, subData, resData, callback);
    })
  } else {
    const re = SetRes.successRes(resData);
    callback(re);
  }
}

module.exports = {
  getSubmissionData
}

const geLeadData = (id, callback) => {
  axios.get('https://ctb2blvapi.skillworksit.com/euusrs/ctpb2b/v1/get/lead/data/' + id).then((res) => callback(null, res.data)).catch((err) => callback(err, null));
}
