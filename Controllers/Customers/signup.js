var { signup_Validations, intersignup_Validations } = require('./validations');
var CustomerModel = require('../../app/Model/Customer');
var studentModel = require('../../app/Model/interstudents');
module.exports.signup = async function signup(req, res) {
    try {
        var params = req.body;
        if (params == undefined) {
            return res.json({ response: 0, message: "Please pass user request data" })
        }
        var result = await signup_Validations.validate(params);
        if (result.error) {
            res.statusCode = 400;
            return res.json({ response: 0, message: result.error.details[0].message })
        }
        var checkingAdmin_userID = await CustomerModel.findOne({ phoneNumber: params.phoneNumber }).exec();
        if (checkingAdmin_userID) {
            return res.json({ response: 0, message: "Already registered this mobile number" })
        } else {
            var userIDData = "svit" + "@" + new Date().getTime();
            var insertadmin = await CustomerModel.insertMany([{
                userID: userIDData,
                password: params.dob,
                firstName: params.firstName,
                lastName: params.lastName,
                dob: params.dob,
                phoneNumber: params.phoneNumber,
                fatherName: params.fatherName,
                motherName: params.motherName,
                aadharNo: params.aadharNo,
                village: params.village,
                mandal: params.mandal,
                district: params.district,
                collegeName: params.collegeName,
                facebookID: params.facebookID,
                instaID: params.instaID,
                emailID: params.emailID,
                isMobileVerified: true,
                hallTicketNo: params.hallTicketNo,
                applicationNo: params.applicationNo
            }])
            if (insertadmin.length == 0) {
                return res.json({ response: 0, message: "User signup failed" })
            } else {
                return res.json({ response: 3, message: "User signup successfully", password: params.dob, userID: userIDData })
            }
        }
    } catch (error) {
        console.log("try catch error", error);
        return res.json({ response: 0, message: "Something went to wrong" })
    }
}

module.exports.studentsignup = async function studentsignup(req, res) {
    try {
        // var params = req.body;
        var params = JSON.parse(req.body.studentData);
        if (params == undefined) {
            return res.json({ response: 0, message: "Please pass user request data" })
        }
        var result = await intersignup_Validations.validate(params);
        if (result.error) {
            res.statusCode = 400;
            return res.json({ response: 0, message: result.error.details[0].message })
        }
        if (req.files != null) {
            var mobileNumberChecks = [{ studentMobileNumber: params.studentMobileNumber }];
            if (params.fatherMobileNumber) {
                mobileNumberChecks.push({ fatherMobileNumber: params.fatherMobileNumber });
            }
            var checkingAdmin_userID = await studentModel.findOne({ $and: mobileNumberChecks }).exec();
            if (checkingAdmin_userID) {
                return res.json({ response: 0, message: "Already registered this mobile number" })
            } else {

                var imgfiles = req.files.image;
                var imgfilenames = imgfiles.name;
                if (imgfilenames) {

                }
                var date = new Date().getTime().toString();
                var pathfile = './public/images/phots/' + '@SVIT@' + imgfilenames;
                var dbpath = '/images/phots/' + '@SVIT@' + imgfilenames;
                imgfiles.mv(pathfile, (fileError) => {

                })
                var userIDData = "svit" + "@" + new Date().getTime();
                const hallTicketNo = await generateHallTicketNumber();
                var insertadmin = await studentModel.insertMany([{
                    userID: userIDData,
                    password: params.dateOfBirth,

                    // Student Details
                    studentName: params.studentName,
                    fatherName: params.fatherName,
                    motherName: params.motherName,
                    studentMobileNumber: params.studentMobileNumber,
                    fatherMobileNumber: params.fatherMobileNumber,

                    // Academic Details
                    interBranch: params.interBranch,
                    interCollegeName: params.interCollegeName,

                    // Personal Details
                    dateOfBirth: params.dateOfBirth,
                    phoneNumber: params.studentMobileNumber,
                    emailID: params.emailId,

                    // Residential Address
                    doorNumber: params.doorNumber,
                    street: params.street,
                    landmark: params.landmark,
                    villageName: params.villageName,
                    mandal: params.mandal,
                    district: params.district,

                    // Passport Photo
                    passportSizePhoto: dbpath,

                    // Hall Ticket
                    hallTicketNumber: hallTicketNo,

                    isMobileVerified: true
                }]);

                if (insertadmin.length == 0) {
                    return res.json({ response: 0, message: "User signup failed" })
                } else {
                    return res.json({ response: 3, message: "User signup successfully", password: params.dob, userID: userIDData })
                }
            }
        } else {
            return res.json({ response: 0, message: "Please upload passport size photo" })
        }
    } catch (error) {
        console.log("try catch error", error);
        return res.json({ response: 0, message: "Something went to wrong" })
    }
}


const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

// Change this path to where your student model is

exports.downloadHallTicket = async (req, res) => {
    try {
        const { studentMobileNumber, dateOfBirth } = req.body;

        // 1. Validation
        if (!studentMobileNumber || !dateOfBirth) {
            return res.status(400).json({
                result: false,
                message: "Student Mobile Number and Date of Birth are required"
            });
        }

        // 2. Find Student
        const student = await studentModel.findOne({
            studentMobileNumber: studentMobileNumber,
            dateOfBirth: dateOfBirth
        }).lean();

        if (!student) {
            return res.status(404).json({
                result: false,
                message: "Invalid Mobile Number or Date of Birth"
            });
        }

        // 3. Resolve Student Photo
        let photoPath = null;

        if (student.passportSizePhoto) {
            const dbPhotoPath = student.passportSizePhoto.replace(/\\/g, "/");
            const photoFileName = path.basename(dbPhotoPath);

            const possiblePaths = [
                path.join(process.cwd(), "images", "phots", photoFileName),
                path.join(process.cwd(), "public", "images", "phots", photoFileName)
            ];

            for (const filePath of possiblePaths) {
                if (fs.existsSync(filePath)) {
                    photoPath = filePath;
                    break;
                }
            }
        }

        // 4. Create PDF
        const doc = new PDFDocument({
            size: "A4",
            margin: 25
        });

        const fileName = `${student.hallTicketNumber || "HallTicket"}.pdf`;

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

        doc.pipe(res);

        // Outer Border
        doc.rect(20, 20, 555, 802).lineWidth(2).stroke("#000000");
        doc.rect(28, 28, 539, 786).lineWidth(1).stroke("#000000");

        // Header
        doc.rect(35, 35, 525, 105).fill("#203F8C");

        doc.fillColor("#FFFFFF")
            .font("Helvetica-Bold")
            .fontSize(18)
            .text("SLN FOUNDATION SCHOLARSHIP TEST - 2026", 45, 55, {
                width: 505,
                align: "center"
            });

        doc.font("Helvetica")
            .fontSize(11)
            .text(
                "EXAMINATION CENTER: SVIT (Sri Venkateswara Institute of Technology)",
                45, 87,
                { width: 505, align: "center" }
            );

        doc.fontSize(11)
            .text("HALL TICKET / ADMIT CARD (INTERMEDIATE 2ND YEAR)", 45, 112, {
                width: 505,
                align: "center"
            });

        // 5. Exam Details
        doc.rect(48, 155, 499, 48).fillAndStroke("#EEF4FF", "#9CB8D8");

        doc.fillColor("#333333").font("Helvetica").fontSize(9);

        doc.text("TEST DATE", 55, 166, { width: 145, align: "center" });
        doc.text("EXAM TIME", 215, 166, { width: 145, align: "center" });
        doc.text("ROOM NUMBER", 390, 166, { width: 145, align: "center" });

        doc.fontSize(11).font("Helvetica-Bold");

        doc.text("19-12-2026", 55, 181, { width: 145, align: "center" });
        doc.text("10:00 AM - 01:00 PM", 215, 181, { width: 145, align: "center" });

        doc.fillColor("#C03950")
            .text("BLOCK-A / ROOM 204", 390, 181, { width: 145, align: "center" });

        // 6. Student Details
        const details = [
            ["Hall Ticket Number", student.hallTicketNumber],
            ["Registration Number", student.userID || "-"],
            ["Student Name", student.studentName],
            ["Father's Name", student.fatherName],
            ["Mother's Name", student.motherName],
            ["Date of Birth", student.dateOfBirth],
            ["Inter Branch", student.interBranch],
            ["Inter College", student.interCollegeName],
            ["Mobile Number", student.studentMobileNumber],
            [
                "Address",
                [
                    student.doorNumber,
                    student.street,
                    student.landmark,
                    student.village,
                    student.mandal,
                    student.district
                ].filter(Boolean).join(", ")
            ]
        ];

        let y = 230;

        details.forEach(([label, value]) => {
            doc.fillColor("#333333")
                .font("Helvetica")
                .fontSize(10)
                .text(label + ":", 48, y, { width: 125 });

            doc.fillColor("#111111")
                .font("Helvetica-Bold")
                .fontSize(10)
                .text(String(value || "-"), 175, y, { width: 235, height: 35 });

            doc.moveTo(48, y + 23)
                .lineTo(547, y + 23)
                .lineWidth(0.4)
                .strokeColor("#DDDDDD")
                .stroke();

            y += 38;
        });

        // 7. Passport Photo Box (3.5 cm x 4.5 cm ratio, photo fills the box)
        const PHOTO_W = 100;
        const PHOTO_H = 129;
        const PHOTO_X = 547 - PHOTO_W;
        const PHOTO_Y = 215;

        let photoDrawn = false;

        if (photoPath) {
            try {
                doc.save();
                doc.rect(PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H).clip(); // crop outside the box
                doc.image(photoPath, PHOTO_X, PHOTO_Y, {
                    cover: [PHOTO_W, PHOTO_H],
                    align: "center",
                    valign: "center"
                });
                doc.restore();
                photoDrawn = true;
            } catch (imageError) {
                doc.restore();
                // PDFKit supports only JPG / JPEG / PNG
                console.error("PDF Image Error:", imageError.message);
            }
        }

        // Thin border drawn after the photo so it sits on the photo edge
        doc.rect(PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H)
            .lineWidth(0.75)
            .strokeColor("#333333")
            .stroke();

        if (!photoDrawn) {
            doc.fontSize(9)
                .fillColor("#555555")
                .font("Helvetica")
                .text(
                    photoPath
                        ? "PHOTO NOT AVAILABLE"
                        : "AFFIX RECENT\nPASSPORT SIZE\nPHOTOGRAPH\n\n(3.5 cm x 4.5 cm)",
                    PHOTO_X, PHOTO_Y + 45,
                    { width: PHOTO_W, align: "center" }
                );
        }

        doc.font("Helvetica-Bold")
            .fontSize(9)
            .fillColor("#C03950")
            .text("Self-Attested Across", PHOTO_X - 10, PHOTO_Y + PHOTO_H + 6, {
                width: PHOTO_W + 20,
                align: "center"
            });

        // 8. Important Instructions
        doc.rect(48, 635, 499, 125).fillAndStroke("#F5F8FC", "#B8C9D9");

        doc.fillColor("#333333")
            .font("Helvetica-Bold")
            .fontSize(10)
            .text("IMPORTANT INSTRUCTIONS FOR CANDIDATES:", 60, 647);

        doc.font("Helvetica").fontSize(9);

        doc.text(
            "1. Report at SVIT Exam Center by 09:15 AM on 19-12-2026 (Gates close at 09:45 AM).",
            60, 670, { width: 470 }
        );
        doc.text(
            "2. Affix recent passport photograph (3.5 cm x 4.5 cm) in the box above and bring College ID / Aadhaar.",
            60, 695, { width: 470 }
        );
        doc.text(
            "3. Bring blue/black ballpoint pen. Electronic gadgets, calculators, and mobile phones are prohibited.",
            60, 720, { width: 470 }
        );

        // 9. Signature
        doc.font("Helvetica-Bold")
            .fontSize(9)
            .text("Controller of Examinations", 380, 775, { width: 160, align: "right" });

        doc.text("SLN Foundation & SVIT", 380, 788, { width: 160, align: "right" });

        // 10. Finish PDF
        doc.end();

    } catch (error) {
        console.error("Hall Ticket PDF Error:", error);

        if (!res.headersSent) {
            return res.status(500).json({
                result: false,
                message: "Unable to generate Hall Ticket",
                error: error.message
            });
        }

        res.destroy(error);
    }
};



async function generateHallTicketNumber() {
    const prefix = "SVIT2027";

    const lastStudent = await studentModel.findOne({
        hallTicketNumber: { $regex: `^${prefix}\\d{4}$` }
    })
        .sort({ hallTicketNumber: -1 })
        .select("hallTicketNumber")
        .lean();

    let nextNumber = 1;

    if (lastStudent && lastStudent.hallTicketNumber) {
        nextNumber = parseInt(
            lastStudent.hallTicketNumber.replace(prefix, "")
        ) + 1;
    }

    return `${prefix}${String(nextNumber).padStart(4, "0")}`;
}