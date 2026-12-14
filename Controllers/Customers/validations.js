var Joi = require('@hapi/joi');
var uservalidationData = {
    signup_Validations: Joi.object({
        firstName: Joi.string().strict().required(),
        lastName: Joi.string().optional().allow(''),
        dob: Joi.string().strict().required(),
        phoneNumber: Joi.string().strict().required(),
        fatherName: Joi.string().strict().required(),
        motherName: Joi.string().strict().required(),
        aadharNo: Joi.string().optional().allow(''),
        village: Joi.string().strict().required(),
        mandal: Joi.string().strict().required(),
        district: Joi.string().strict().required(),
        collegeName: Joi.string().strict().required(),
        streetNo: Joi.string().strict().required(),
        collegeAddress: Joi.string().strict().required(),
        facebookID: Joi.string().optional().allow(''),
        instaID: Joi.string().optional().allow(''),
        emailID: Joi.string().optional().allow(''),
        hallTicketNo:Joi.string().optional().allow(''),
        applicationNo:Joi.string().optional().allow(''),
        register_type: Joi.string().strict().required(),

    }),

     intersignup_Validations: Joi.object({
        studentName: Joi.string().strict().required(),
        fatherName: Joi.string().strict().required(),
        motherName: Joi.string().strict().required(),
        interBranch: Joi.string().strict().required(),
        interCollegeName: Joi.string().strict().required(),
        dateOfBirth: Joi.string().strict().required(),
        studentMobileNumber: Joi.string().optional().allow(''),
        fatherMobileNumber: Joi.string().optional().allow(''),
        emailId: Joi.string().strict().required(),
        doorNumber: Joi.string().optional().allow(''),
        street: Joi.string().strict().required(),
        landmark: Joi.string().strict().required(),
        villageName: Joi.string().strict().required(),
        mandal: Joi.string().strict().required(),
        district: Joi.string().optional().allow(''),

    }),
    customervalidations: Joi.object({
        userID: Joi.string().strict().required(),
        password: Joi.string().strict().required()
    })
}
module.exports = uservalidationData