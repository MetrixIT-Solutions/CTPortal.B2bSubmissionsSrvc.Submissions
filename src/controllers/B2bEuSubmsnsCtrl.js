/**
 * Copyright (C) SkillworksIT Solutions Pvt Ltd - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Skillworks IT <contact@skillworksit.com>, Aug 2024
 */

var fs = require('fs');
var multer = require('multer');
var {v4: uuidv4} = require('uuid');

const cs = require('../services/CommonSrvc');
const util = require('../lib/util');
const SetRes = require('../SetRes');
const b2bEuSubmsnsCvs = require('./apiVldns/B2bEuSubmsnsCtrlVldns');
const b2bEuSubmsnsSrvc = require('../services/B2bEuSubmsnsSrvc');
const tokens = require('../tokens');

const apiServerStatus = (req, res) => {
  const resObj = SetRes.apiServerStatus();
  util.sendApiRes(res, resObj);
}

const getB2bSubmsnsList = (req, res) => {
  const vds = b2bEuSubmsnsCvs.listVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
      if (tv.flag) {
        b2bEuSubmsnsSrvc.getB2bSubmsnsList(req.body, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else {
        util.sendApiRes(res, tv.result);
      }
    });
  } else {
    util.sendApiRes(res, vds.result);
  }
}

var storage = multer.diskStorage({
  destination: async (req, file, callback) => {
    const imgid = await getFolderId(req.params?.recordid);
    var uplLoc = 'assets/files/' + imgid;
    if (!fs.existsSync(uplLoc)) {
      fs.mkdirSync(uplLoc);
    }
    callback(null, uplLoc);
  },
  filename: (req, file, callback) => {
    const rfname = cs.getCurDtTmName();
    const newFileName = `${rfname}-${file.originalname}`; // Rename file
    callback(null, newFileName);
  }
});
var upload = multer({ storage }).single('file');

const postB2bSubmsnCreate = (req, res, next) => {
  upload(req, res, (err) => {
    const vds = b2bEuSubmsnsCvs.createVldn(req);
    if (vds.flag) {
      tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
        const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
        if (tv.flag) {
          b2bEuSubmsnsSrvc.postB2bSubmsnCreate(req, tData, (resObj) => {
            const apiRes = {...resObj, userObj: tData?.data};
            util.sendApiRes(res, apiRes);
          });
        } else {
          if (req.file) {
            const filesPath = [req.file];
            cs.dltFolder(filesPath);
          }
          util.sendApiRes(res, tv.result);
        }
      });
    } else {
      if (req.file) {
        const filesPath = [req.file];
        cs.dltFolder(filesPath);
      }
      util.sendApiRes(res, vds.result);
    }
  });
}

const getB2bSubmsnView = (req, res) => {
  const vds = b2bEuSubmsnsCvs.viewVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
      if (tv.flag) {
        b2bEuSubmsnsSrvc.getB2bSubmsnView(req.params.recordid, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else {
        util.sendApiRes(res, tv.result);
      }
    });
  } else {
    util.sendApiRes(res, vds.result);
  }
}

const putB2bSubmsnStatusUpdate = (req, res) => {
  const vds = b2bEuSubmsnsCvs.statusVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
      if (tv.flag) {
        b2bEuSubmsnsSrvc.putB2bSubmsnStatusUpdate(req, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else {
        util.sendApiRes(res, tv.result);
      }
    });
  } else {
    util.sendApiRes(res, vds.result);
  }
}

const putB2bSubmsnUpdate = (req, res) => {
  upload(req, res, (err) => {
    const vds = b2bEuSubmsnsCvs.updateVldn(req);
    if (vds.flag) {
      tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
        const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
        if (tv.flag) {
          b2bEuSubmsnsSrvc.putB2bSubmsnUpdate(req, tData, (resObj) => {
            const apiRes = {...resObj, userObj: tData?.data};
            util.sendApiRes(res, apiRes);
          });
        } else {
          if (req.file) {
            const filesPath = [req.file];
            cs.dltFolder(filesPath);
          }
          util.sendApiRes(res, tv.result);
        }
      });
    } else {
      if (req.file) {
        const filesPath = [req.file];
        cs.dltFolder(filesPath);
      }
      util.sendApiRes(res, vds.result);
    }
  });
}

const putB2bSubmsnsShlstStsUpdate = (req, res) => {
  upload(req, res, (err) => {
    const vds = b2bEuSubmsnsCvs.statusUpdVldn(req);
    if (vds.flag) {
      tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
        const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
        if (tv.flag) {
          b2bEuSubmsnsSrvc.putB2bSubmsnsShlstStsUpdate(req, tData.tokenData, (resObj) => {
            const apiRes = {...resObj, userObj: tData?.data};
            util.sendApiRes(res, apiRes);
          });
        } else {
          if (req.file) {
            const filesPath = [req.file];
            cs.dltFolder(filesPath);
          }
          util.sendApiRes(res, tv.result);
        }
      });
    } else {
      if (req.file) {
        const filesPath = [req.file];
        cs.dltFolder(filesPath);
      }
      util.sendApiRes(res, vds.result);
    }
  });
}

const putB2bSubmsnsPhrUpdate = (req, res) => {
  upload(req, res, (err) => {
    const vds = b2bEuSubmsnsCvs.subPhrUpdVldn(req);
    if (vds.flag) {
      tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
        const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
        if (tv.flag) {
          b2bEuSubmsnsSrvc.putB2bSubmsnsPhrUpdate(req, tData.tokenData, (resObj) => {
            const apiRes = {...resObj, userObj: tData?.data};
            util.sendApiRes(res, apiRes);
          });
        } else {
          if (req.file) {
            const filesPath = [req.file];
            cs.dltFolder(filesPath);
          }
          util.sendApiRes(res, tv.result);
        }
      });
    } else {
      if (req.file) {
        const filesPath = [req.file];
        cs.dltFolder(filesPath);
      }
      util.sendApiRes(res, vds.result);
    }
  });
}

const getB2bSubmsnsHistoryList = (req, res) => {
  const vds = b2bEuSubmsnsCvs.hstrListVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
      if (tv.flag) {
        b2bEuSubmsnsSrvc.getB2bSubmsnsHistoryList(req.params.recordid, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else {
        util.sendApiRes(res, tv.result);
      }
    });
  } else {
    util.sendApiRes(res, vds.result);
  }
}

const getB2bSubmsnsHistoryView = (req, res) => {
  const vds = b2bEuSubmsnsCvs.hstrListVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
      if (tv.flag) {
        b2bEuSubmsnsSrvc.getB2bSubmsnsHistoryView(req.params.recordid, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else {
        util.sendApiRes(res, tv.result);
      }
    });
  } else {
    util.sendApiRes(res, vds.result);
  }
}

const getB2bSubmsnseUsrView = (req, res) => {  
  const vds = b2bEuSubmsnsCvs.viewVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
      if (tv.flag) {
        b2bEuSubmsnsSrvc.getB2bSubmsnseUsrView(req.params.recordid, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else {
        util.sendApiRes(res, tv.result);
      }
    });
  } else {
    util.sendApiRes(res, vds.result);
  }
}

const postB2bSubmsnsPayrateHstry = (req, res) => {
  const vds = b2bEuSubmsnsCvs.prhstrListVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
      if (tv.flag) {
        b2bEuSubmsnsSrvc.postB2bSubmsnsPayrateHstry(req.body, tData.tokenData, (resObj) => {
          const apiRes = {...resObj, userObj: tData?.data};
          util.sendApiRes(res, apiRes);
        });
      } else {
        util.sendApiRes(res, tv.result);
      }
    });
  } else {
    util.sendApiRes(res, vds.result);
  }
}

const postB2bSubmsnPriCreate = (req, res) => {
  const vds = b2bEuSubmsnsCvs.subPrtUpdtVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
      if (tv.flag) {
        b2bEuSubmsnsSrvc.postB2bSubmsnPriCreate(req.params.id, req.body, tData.tokenData, (resObj) => {
          const apiRes = { ...resObj, userObj: tData?.data };
          util.sendApiRes(res, apiRes);
        });
      } else {
        util.sendApiRes(res, tv.result);
      }
    });
  } else {
    util.sendApiRes(res, vds.result);
  }
}

const putB2bSubmsnsProfileUpdate = (req, res) => {  
  const vds = b2bEuSubmsnsCvs.subPrtDataUpdtVldn(req);
  if (vds.flag) {
    tokens.refreshToken(req.headers.ctpb2batoken, res, (tData) => {
      const tv = b2bEuSubmsnsCvs.tokenVldn(tData);
      if (tv.flag) {
        b2bEuSubmsnsSrvc.putB2bSubmsnsProfileUpdate(req.body, tData.tokenData, (resObj) => {
          const apiRes = { ...resObj, userObj: tData?.data };
          util.sendApiRes(res, apiRes);
        });
      } else {
        util.sendApiRes(res, tv.result);
      }
    });
  } else {
    util.sendApiRes(res, vds.result);
  }
}


module.exports = {
  apiServerStatus, getB2bSubmsnsList, postB2bSubmsnCreate, getB2bSubmsnView, putB2bSubmsnStatusUpdate, putB2bSubmsnUpdate, putB2bSubmsnsShlstStsUpdate, putB2bSubmsnsPhrUpdate, getB2bSubmsnsHistoryList, getB2bSubmsnsHistoryView,
  getB2bSubmsnseUsrView, postB2bSubmsnsPayrateHstry, postB2bSubmsnPriCreate, putB2bSubmsnsProfileUpdate
};

const getFolderId = async (imgid) => {
  if (imgid) {
    return imgid;
  } else {
    const currNum = uuidv4();
    return currNum;
  }
}