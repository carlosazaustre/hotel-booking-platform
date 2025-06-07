import { PaymentId } from "../../../../payments/domain/value-objects/payment-id";
import { givenValidMoney } from "../../common";
import { givenValidUserId } from "../users";

export interface PaymentEventTestData {
  paymentId: PaymentId;
  userId: ReturnType<typeof givenValidUserId>;
  amount: ReturnType<typeof givenValidMoney>;
}

export const givenPaymentEventTestData = (): PaymentEventTestData => ({
  paymentId: PaymentId.generate().getOrThrow(),
  userId: givenValidUserId(),
  amount: givenValidMoney(),
});
