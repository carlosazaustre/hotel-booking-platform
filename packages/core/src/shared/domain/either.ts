/**
 * Discriminated union types for Either values
 */
type Left<L> = { kind: "left"; leftValue: L };
type Right<R> = { kind: "right"; rightValue: R };
type EitherValue<L, R> = Left<L> | Right<R>;

/**
 * Represents a value of one of two possible types (a disjoint union).
 * An instance of Either is either a Left or Right value.
 *
 * @template L The type of the Left value (typically an error)
 * @template R The type of the Right value (typically a success value)
 */
export class Either<L, R> {
  private constructor(private readonly value: EitherValue<L, R>) {}

  // Creates a Left instance representing an error
  static left<L, R>(value: L): Either<L, R> {
    return new Either<L, R>({ kind: "left", leftValue: value });
  }

  // Creates a Right instance representing a success value
  static right<L, R>(value: R): Either<L, R> {
    return new Either<L, R>({ kind: "right", rightValue: value });
  }

  // Returns true if this is a Left, false otherwise
  isLeft(): boolean {
    return this.value.kind === "left";
  }

  // Returns true if this is a Right, false otherwise
  isRight(): boolean {
    return this.value.kind === "right";
  }

  // Pattern matching for Either values
  fold<T>(onLeft: (left: L) => T, onRight: (right: R) => T): T {
    switch (this.value.kind) {
      case "left":
        return onLeft(this.value.leftValue);
      case "right":
        return onRight(this.value.rightValue);
    }
  }

  // Applies a function to the Right value if this is a Right, otherwise returns this
  map<T>(fn: (r: R) => T): Either<L, T> {
    return this.flatMap((r) => Either.right(fn(r)));
  }

  // Chains computations that return Either values
  flatMap<T>(fn: (right: R) => Either<L, T>): Either<L, T> {
    return this.fold(
      (leftValue) => Either.left(leftValue),
      (rightValue) => fn(rightValue),
    );
  }

  // Applies a function to the Left value if this is a Left, otherwise returns this
  mapLeft<T>(fn: (l: L) => T): Either<T, R> {
    return this.flatMapLeft((l) => Either.left(fn(l)));
  }

  // Chains computations on the Left side
  flatMapLeft<T>(fn: (left: L) => Either<T, R>): Either<T, R> {
    return this.fold(
      (leftValue) => fn(leftValue),
      (rightValue) => Either.right(rightValue),
    );
  }

  // Extracts the value from Right or returns the provided default
  getOrElse(defaultValue: R): R {
    return this.fold(
      () => defaultValue,
      (rightValue) => rightValue,
    );
  }

  // Extracts the value from Right or throws the Left value as an error
  getOrThrow(errorMessage?: string): R {
    return this.fold(
      (leftValue) => {
        if (errorMessage) {
          throw new Error(errorMessage);
        }
        throw leftValue;
      },
      (rightValue) => rightValue,
    );
  }

  // Gets the Left value or throws if this is a Right
  getLeft(): L {
    return this.fold(
      (leftValue) => leftValue,
      () => {
        throw new Error("Cannot get Left value from Right");
      },
    );
  }

  // Gets the Right value or throws if this is a Left
  getRight(): R {
    return this.fold(
      () => {
        throw new Error("Cannot get Right value from Left");
      },
      (rightValue) => rightValue,
    );
  }
}

// Helper function to create a Left instance
export const left = <L, R>(value: L): Either<L, R> => Either.left(value);

// Helper function to create a Right instance
export const right = <L, R>(value: R): Either<L, R> => Either.right(value);

// Type guard to check if a value is an Either
export const isEither = <L, R>(value: unknown): value is Either<L, R> => {
  return value instanceof Either;
};
