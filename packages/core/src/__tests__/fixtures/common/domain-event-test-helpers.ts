import { expect } from "vitest";
import type { DomainEvent } from "../../../_shared/domain/domain-event";

export interface DomainEventTestCase<T extends DomainEvent> {
  eventName: string;
  createEvent: () => T;
  getAggregateId: (event: T) => string;
}

export const expectEventProperties = <T extends DomainEvent>(event: T, expectedProperties: Partial<T>): void => {
  // Assert all provided properties match
  for (const [key, value] of Object.entries(expectedProperties)) {
    expect(event[key as keyof T]).toBe(value);
  }

  // Assert timestamp properties
  expect(event.occurredOn).toBeInstanceOf(Date);
  expect(event.occurredOn.getTime()).toBeLessThanOrEqual(Date.now());
};

export const expectEventTimestamp = <T extends DomainEvent>(event: T): void => {
  expect(event.occurredOn).toBeInstanceOf(Date);
  expect(event.occurredOn.getTime()).toBeLessThanOrEqual(Date.now());
};

export const expectTimestampWithinRange = <T extends DomainEvent>(
  event: T,
  beforeCreation: number,
  afterCreation: number,
): void => {
  expect(event.occurredOn.getTime()).toBeGreaterThanOrEqual(beforeCreation);
  expect(event.occurredOn.getTime()).toBeLessThanOrEqual(afterCreation);
};

export const testEventName = <T extends DomainEvent>(createEvent: () => T, expectedEventName: string): void => {
  // Given
  const event = createEvent();

  // When
  const eventName = event.eventName();

  // Then
  expect(eventName).toBe(expectedEventName);
};

export const testAggregateId = <T extends DomainEvent>(
  createEvent: () => T,
  getExpectedAggregateId: (event: T) => string,
): void => {
  // Given
  const event = createEvent();

  // When
  const aggregateId = event.aggregateId();

  // Then
  const expectedId = getExpectedAggregateId(event);
  expect(aggregateId).toBe(expectedId);
  expect(typeof aggregateId).toBe("string");
};
