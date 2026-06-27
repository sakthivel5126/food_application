import { useState } from "react";
import Navbar from "../components/Navbar";
import "./Help.css";
import Footer from "../components/Footer";
function Help() {
  const faqData = [
    "I want to partner my restaurant with Food",
    "What are the mandatory documents needed to list my restaurant on Food?",
    "I want to opt-out from Google reserve",
    "After I submit all documents, how long will it take for my restaurant to go live?",
    "What is this one time Onboarding fee? Do I have to pay for it while registering?"
  ];

  const [openIndex, setOpenIndex] = useState(null);

  const handleClick = (index) => {
    if (openIndex === index) {
      setOpenIndex(null);
    } else {
      setOpenIndex(index);
    }
  };

  return (
    <>
      <Navbar />

      <div className="help-page">
        <div className="help-header">
          <h1>Help & Support</h1>
          <p>Let's take a step ahead and help you better.</p>
        </div>

        <div className="faq-container">
          <h2>Partner Onboarding</h2>

          {faqData.map((question, index) => (
            <div key={index} className="faq-item">
              <div
                className="faq-question"
                onClick={() => handleClick(index)}
              >
                <span>{question}</span>

                <span className="arrow">
                  {openIndex === index ? "▲" : "▼"}
                </span>
              </div>

              {openIndex === index && (
                <div className="faq-answer"></div>
              )}
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
}

export default Help;