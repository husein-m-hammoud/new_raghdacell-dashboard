import React, { useEffect } from "react";
import { fetchData, useFETCH, usePOST } from "../../APIs/useMyAPI";
import { ButtonRed, Buttons, Input, Title } from "../../components";
import { Col, Row } from "../../Grid-system";

import Loading from "../../Tools/Loading";

const Payment = () => {
  const {
    handleChangeInput,
    handleSubmit,
    setFormData,
    formData,
    loading,
    error,
  } = usePOST();
  const { data } = useFETCH(`admin/payments/info`);
  const handleSubmitMain = (e) => {
    e.preventDefault();
    handleSubmit("admin/payments/info", "", true);
  };
  let dataOld = data?.data.data;

  // Whish auto-deposit sits behind its own endpoint on purpose: the save above
  // (admin/payments/info) rewrites every field in its own list, so a flag that
  // rode along in this form would be switched off by any unrelated save.
  const autoDepositUrl = `admin/whish/auto-deposit`;
  const { data: autoDepositData, reCallUrl: reCallAutoDeposit } =
    useFETCH(autoDepositUrl);
  // Distinguish "off" from "not answered". A dashboard deployed ahead of its
  // backend gets no response here, and !!undefined would have rendered a
  // confident "deposits are OFF" while the backend was still crediting.
  const autoDepositRaw = autoDepositData?.data?.whish_auto_deposit;
  const autoDepositKnown = autoDepositRaw !== undefined;
  const autoDepositOn = !!autoDepositRaw;

  const toggleAutoDeposit = async () => {
    const next = !autoDepositOn;
    if (
      !window.confirm(
        next
          ? "Turn Whish auto deposit ON? Incoming Whish payments will credit wallets automatically."
          : "Turn Whish auto deposit OFF? Incoming Whish payments will no longer credit wallets."
      )
    ) {
      return;
    }
    const fetchedData = await fetchData(autoDepositUrl, { enabled: next });
    if (fetchedData?.message) {
      reCallAutoDeposit(autoDepositUrl);
    }
  };
  useEffect(() => {
    setFormData({
      ...formData,
      usdt_trc20: dataOld?.usdt_trc20,
      usdt_bep20: dataOld?.usdt_bep20,
      usdt_tax_percentage: dataOld?.usdt_tax_percentage,
      whish_money_text: dataOld?.whish_money_text,
      whish_money_tax_percentage: dataOld?.whish_money_tax_percentage,
      omt_pay_text: dataOld?.omt_pay_text,
      omt_pay_tax_percentage: dataOld?.omt_pay_tax_percentage,
    });
  }, [dataOld]);

  return (
    <div>
      <Title title="Payments" />
      <div className="border-2 border-Purple rounded-2xl">
        <Row className="p-4">
          <Input
            name="usdt_trc20"
            onChange={handleChangeInput}
            placeholder={"usdt trc20 "}
            value={formData?.usdt_trc20}
          />
         
          <Input
            name="usdt_bep20"
            onChange={handleChangeInput}
            placeholder={"usdt bep20"}
            value={formData?.usdt_bep20}
          />
   
          <Input
            name="usdt_tax_percentage"
            className="w-full"
            col={12}
            onChange={handleChangeInput}
            placeholder={"usdt percentage"}
            value={formData?.usdt_tax_percentage}
          />
      
          <Input
            name="whish_money_text"
            onChange={handleChangeInput}
            placeholder={"whish money"}
            value={formData?.whish_money_text}
          />
          <Input
            name="whish_money_tax_percentage"
            onChange={handleChangeInput}
            placeholder={"whish money percentage"}
            value={formData?.whish_money_tax_percentage}
          />
          <Col col={12}>
            <div className="border border-Pink rounded-xl p-3 my-2">
              <div className="flex justify-between items-center gap-2 flex-wrap">
                <div>
                  <p className="font-semibold">Whish auto deposit</p>
                  <p className="text-sm text-gray-500">
                    When this is on, a Whish payment whose note is the
                    customer's id + 1000 charges their wallet by itself, minus
                    the whish money percentage above. Turning it off stops the
                    automatic charging; nothing else changes.
                  </p>
                </div>
                {autoDepositKnown && (
                  <Buttons
                    onClick={toggleAutoDeposit}
                    className={`${
                      autoDepositOn
                        ? "bg-red-600 text-white"
                        : "bg-Pink text-white"
                    } px-4`}
                    name={autoDepositOn ? "Turn Off" : "Turn On"}
                  />
                )}
              </div>
              <p
                className={`text-sm font-semibold mt-1 ${
                  !autoDepositKnown
                    ? "text-gray-500"
                    : autoDepositOn
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {!autoDepositKnown
                  ? "Could not read the switch from the server. If this backend has not been updated yet, automatic deposits are still running."
                  : autoDepositOn
                  ? "Automatic deposits are ON"
                  : "Automatic deposits are OFF"}
              </p>
            </div>
          </Col>
           <Input
            name="omt_pay_text"
            onChange={handleChangeInput}
            placeholder={"OMT Pay"}
            value={formData?.omt_pay_text}
          />
          <Input
            name="omt_pay_tax_percentage"
            onChange={handleChangeInput}
            placeholder={"OMT Pay percentage"}
            value={formData?.omt_pay_tax_percentage}
          />


          <Col md={4}>
            <ButtonRed
              name="Save"
              onClick={handleSubmitMain}
              className="py-2"
            />
          </Col>
        </Row>
        <div className="text-red-500 font-semibold">{error}</div>
      </div>
      {loading ? <Loading /> : ""}
    </div>
  );
};

export default Payment;
