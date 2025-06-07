import { Id } from "../../../src/_shared/value-objects/id";
import { givenAnotherValidUuid, givenValidUuid } from "./primitives";

/**
 * Domain test builders for shared value objects
 */

export type IdType = "user" | "room" | "booking" | "payment";

export function givenValidId(type: IdType, uuid?: string): Id {
  return Id.create({ type, id: uuid || givenValidUuid() }).getOrThrow();
}

export function givenAnotherId(type: IdType, uuid?: string): Id {
  return Id.create({ type, id: uuid || givenAnotherValidUuid() }).getOrThrow();
}

export function givenNewId(type: IdType): Id {
  return Id.create({ type }).getOrThrow();
}
