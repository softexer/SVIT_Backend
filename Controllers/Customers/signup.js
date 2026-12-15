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
         var params = req.body;
        if (params == undefined) {
            return res.json({ response: 0, message: "Please pass user request data" })
        }
        var result = await intersignup_Validations.validate(params);
        if (result.error) {
            res.statusCode = 400;
            return res.json({ response: 0, message: result.error.details[0].message })
        }
     //   if (req.files != null) {
            var mobileNumberChecks = [{ studentMobileNumber: params.studentMobileNumber }];
            if (params.fatherMobileNumber) {
                mobileNumberChecks.push({ fatherMobileNumber: params.fatherMobileNumber });
            }
            var checkingAdmin_userID = await studentModel.findOne({ $and: mobileNumberChecks }).exec();
            if (checkingAdmin_userID) {
                return res.json({ response: 0, message: "Already registered this mobile number" })
            } else {

                // var imgfiles = req.files.image;
                // var imgfilenames = imgfiles.name;
                // if (imgfilenames) {

                // }
                // var date = new Date().getTime().toString();
                // var pathfile = './public/images/phots/' + '@SVIT@' + imgfilenames;
                // var dbpath = '/images/phots/' + '@SVIT@' + imgfilenames;
                // imgfiles.mv(pathfile, (fileError) => {

                // })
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
                    // passportSizePhoto: dbpath,

                    // Hall Ticket
                    hallTicketNumber: hallTicketNo,

                    isMobileVerified: true
                }]);

                if (insertadmin.length == 0) {
                    return res.json({ response: 0, message: "User signup failed" })
                } else {
                    return res.json({ response: 3, message: "User signup successfully", password: params.dob, userID: userIDData,studentMobilenumber: params.studentMobileNumber, dateOfBirth: params.dateOfBirth, hallTicketNumber: hallTicketNo })
                }
            }
        // } else {
        //     return res.json({ response: 0, message: "Please upload passport size photo" })
        // }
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
  const fs = require("fs");
const path = require("path");

// Escape user data before putting it into HTML
const esc = (v) =>
    String(v ?? "-")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

// Convert a local image file to a data URI
const imageToDataUri = (filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    const mime =
        ext === ".png" ? "image/png" :
        ext === ".webp" ? "image/webp" :
        "image/jpeg";
    return `data:${mime};base64,${fs.readFileSync(filePath).toString("base64")}`;
};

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
        studentMobileNumber,
        dateOfBirth
    }).lean();

    if (!student) {
        return res.status(404).json({
            result: false,
            message: "Invalid Mobile Number or Date of Birth"
        });
    }

    // 3. Resolve Student Photo
    let photoSrc = null;

    if (student.passportSizePhoto) {
        const dbPhotoPath = student.passportSizePhoto.replace(/\\/g, "/");
        const photoFileName = path.basename(dbPhotoPath);

        const possiblePaths = [
            path.join(process.cwd(), "images", "phots", photoFileName),
            path.join(process.cwd(), "public", "images", "phots", photoFileName)
        ];

        for (const filePath of possiblePaths) {
            if (fs.existsSync(filePath)) {
                try {
                    photoSrc = imageToDataUri(filePath);
                } catch (e) {
                    console.error("Photo read error:", e.message);
                }
                break;
            }
        }
    }

    // 4. Student details
    const address = [
        student.doorNumber,
        student.street,
        student.landmark,
        student.village,
        student.mandal,
        student.district
    ].filter(Boolean).join(", ");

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
        ["Address", address]
    ];

    const rowsHtml = details
        .map(([label, value]) => `
            <div class="row">
                <div class="label">${esc(label)}:</div>
                <div class="value">${esc(value || "-")}</div>
            </div>`)
        .join("");

    const photoHtml = photoSrc
        ? `<img src="${photoSrc}" alt="Student Photo" />`
        : `<div class="photo-placeholder">AFFIX RECENT<br>PASSPORT SIZE<br>PHOTOGRAPH<br><br>(3.5 cm x 4.5 cm)</div>`;

    // 5. Build HTML
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(student.hallTicketNumber || "Hall Ticket")}</title>
<style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    body {
        margin: 0;
        background: #e9ecf1;
        font-family: Helvetica, Arial, sans-serif;
        color: #333;
    }
    .toolbar { text-align: center; padding: 12px; }
    .toolbar button {
        background: #203F8C; color: #fff; border: 0;
        padding: 10px 24px; font-size: 14px; border-radius: 4px; cursor: pointer;
    }
    .page {
        width: 210mm;
        min-height: 297mm;
        margin: 0 auto 20px;
        background: #fff;
        padding: 6mm;
    }
    .outer {
        border: 2px solid #000;
        padding: 3px;
        min-height: calc(297mm - 12mm);
    }
    .inner {
        border: 1px solid #000;
        padding: 8px;
        min-height: calc(297mm - 12mm - 10px);
        position: relative;
    }
    .header {
        background: #203F8C;
        color: #fff;
        text-align: center;
        padding: 18px 10px;
    }
    .header h1 { margin: 0 0 12px; font-size: 18px; }
    .header p { margin: 0 0 10px; font-size: 11px; }
    .header p:last-child { margin: 0; }

    .exam {
        margin: 14px 8px 0;
        background: #EEF4FF;
        border: 1px solid #9CB8D8;
        display: flex;
        text-align: center;
        padding: 8px 0;
    }
    .exam div { flex: 1; }
    .exam small { display: block; font-size: 9px; margin-bottom: 4px; }
    .exam b { font-size: 11px; color: #111; }
    .exam b.room { color: #C03950; }

    .main { position: relative; margin: 18px 8px 0; min-height: 400px; }
    .row {
        display: flex;
        padding: 9px 0;
        border-bottom: 0.4px solid #ddd;
        font-size: 10px;
        width: calc(100% - 115px);
        min-height: 38px;
    }
    .row .label { width: 125px; flex-shrink: 0; }
    .row .value { font-weight: bold; color: #111; flex: 1; word-break: break-word; }

    .photo-wrap {
        position: absolute;
        top: -15px; right: 0;
        width: 100px;
        text-align: center;
    }
    .photo-box {
        width: 100px; height: 129px;
        border: 0.75px solid #333;
        overflow: hidden;
    }
    .photo-box img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .photo-placeholder {
        font-size: 9px; color: #555;
        padding-top: 40px; text-align: center;
    }
    .self-attest {
        margin-top: 6px;
        font-size: 9px; font-weight: bold; color: #C03950;
    }

    .instructions {
        margin: 14px 8px 0;
        background: #F5F8FC;
        border: 1px solid #B8C9D9;
        padding: 12px;
        font-size: 9px;
    }
    .instructions h3 { margin: 0 0 10px; font-size: 10px; }
    .instructions p { margin: 0 0 12px; line-height: 1.4; }

    .sign {
        margin: 12px 8px 0;
        text-align: right;
        font-size: 9px;
        font-weight: bold;
        line-height: 1.5;
    }

    @media print {
        body { background: #fff; }
        .toolbar { display: none; }
        .page { margin: 0; }
        * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
</style>
</head>
<body>
    <div class="toolbar">
        <button onclick="window.print()">Print / Save as PDF</button>
    </div>

    <div class="page">
        <div class="outer">
            <div class="inner">

                <div class="header">
                    <h1>SLN FOUNDATION SCHOLARSHIP TEST - 2026</h1>
                    <p>EXAMINATION CENTER: SVIT (Sri Venkateswara Institute of Technology)</p>
                    <p>HALL TICKET / ADMIT CARD (INTERMEDIATE 2ND YEAR)</p>
                </div>

                <div class="exam">
                    <div><small>TEST DATE</small><b>19-12-2026</b></div>
                    <div><small>EXAM TIME</small><b>10:00 AM - 01:00 PM</b></div>
                    <div><small>ROOM NUMBER</small><b class="room">BLOCK-A / ROOM 204</b></div>
                </div>

                <div class="main">
                    ${rowsHtml}

                    <div class="photo-wrap">
                        <div class="photo-box">${photoHtml}</div>
                        <div class="self-attest">Self-Attested Across</div>
                    </div>
                </div>

                <div class="instructions">
                    <h3>IMPORTANT INSTRUCTIONS FOR CANDIDATES:</h3>
                    <p>1. Report at SVIT Exam Center by 09:15 AM on 19-12-2026 (Gates close at 09:45 AM).</p>
                    <p>2. Affix recent passport photograph (3.5 cm x 4.5 cm) in the box above and bring College ID / Aadhaar.</p>
                    <p>3. Bring blue/black ballpoint pen. Electronic gadgets, calculators, and mobile phones are prohibited.</p>
                </div>

                <div class="sign">
                    Controller of Examinations<br>
                    SLN Foundation &amp; SVIT
                </div>

            </div>
        </div>
    </div>
</body>
</html>`;

    // 6. Send HTML
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(html);

} catch (error) {
    console.error("Hall Ticket HTML Error:", error);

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