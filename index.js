import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

/* Health check */
app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});

/* Contact API */
app.post("/api/contact", async (req, res) => {
  const { name, phone, email, message } = req.body;

  if (!name || !phone) {
    return res.status(400).json({
      message: "Name and phone are required",
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    /* Email to Admin */
    await transporter.sendMail({
      from: `"PK Jewellery Website" <${process.env.EMAIL_USER}>`,
      to: process.env.RECEIVER_EMAIL,
      subject: "New Contact Enquiry",
      html: `
        <h3>New Contact Enquiry</h3>
        <p><b>Name:</b> ${name}</p>
        <p><b>Phone:</b> ${phone}</p>
        <p><b>Email:</b> ${email || "N/A"}</p>
        <p><b>Message:</b><br/>${message || "N/A"}</p>
      `,
    });

    /* Optional: Auto-reply to customer */
    if (email) {
      await transporter.sendMail({
        from: `"PK Jewellery" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "We received your enquiry",
        html: `
          <p>Hi ${name},</p>
          <p>Thank you for contacting PK Jewellery.</p>
          <p>Our team will contact you shortly.</p>
          <br/>
          <p>Regards,<br/>PK Jewellery</p>
        `,
      });
    }

    res.status(200).json({
      message: "Enquiry sent successfully",
    });
  } catch (error) {
    console.error("Email error:", error);
    res.status(500).json({
      message: "Failed to send enquiry",
    });
  }
});

app.listen(8000, () => {
  console.log("Server running on http://localhost:8000");
});
