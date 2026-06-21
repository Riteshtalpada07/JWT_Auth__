export function generateOTP(){
    return Math.floor(100000 + Math.random()*900000).toString();
}

export function getOtpHtml(otp){
    return `
   <!DOCTYPE html>

<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OTP Verification</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:Arial,sans-serif;">

<div style="max-width:500px;margin:50px auto;background:#ffffff;border-radius:12px;padding:40px 30px;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,0.1);"> 
<h2 style="color:#4f46e5;margin-bottom:20px;"> OTP Verification </h2>
 <p style="color:#555;font-size:16px;line-height:1.6;"> Use the OTP below to verify your account. </p>
  <div style="margin:30px 0;"> 
  <h2 style="display:inline-block;background:#eef2ff;color:#4f46e5;padding:15px 30px;border-radius:8px;letter-spacing:5px;margin:0;"> ${otp} </h2> 
  </div> 
   </div>

</body>
</html>

` }