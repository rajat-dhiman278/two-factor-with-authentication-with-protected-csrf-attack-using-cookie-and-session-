import { createTransport } from "nodemailer";

const sendMail = async ({ email, subject, html }) => {
  try {
    const transporter = createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      requireTLS: true,
      auth: {
        user: process.env.EmailUser,
        pass: process.env.EmailPassword,
      },
    });
    const mailOptions = {
      from: process.env.EmailUser,
      to: email,
      subject,
      html,
    };
    await transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log(error);
      } else {
        console.log("Mail has been sent", info.response);
      }
    });
  } catch (error) {
    console.log(error);

    res.status(400).json({
      success: false,
      message: "Something went wrong! Please try again",
    });
  }
};

export { sendMail };
