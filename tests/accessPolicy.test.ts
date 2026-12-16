import test from "node:test";
import assert from "node:assert/strict";
import { publicRegistrationRole, isSupportedRole, readBearer, demoMutationAllowed, validCoordinate } from "../server/accessPolicy";
test("registration defaults to analyst",()=>assert.equal(publicRegistrationRole,"ANALYST"));
test("reject unknown roles",()=>{assert.equal(isSupportedRole("ADMIN"),true);assert.equal(isSupportedRole("ROOT"),false);assert.equal(isSupportedRole(null),false);});
test("bearer header only",()=>{assert.equal(readBearer("Bearer example"),"example");assert.equal(readBearer("Basic example"),undefined);assert.equal(readBearer(undefined),undefined);});
test("demo mutations blocked in live mode",()=>{assert.equal(demoMutationAllowed(true),false);assert.equal(demoMutationAllowed(false),true);});
test("coordinates must be finite and in range",()=>{assert.equal(validCoordinate("0",90),true);assert.equal(validCoordinate("",90),false);assert.equal(validCoordinate(91,90),false);assert.equal(validCoordinate(Infinity,180),false);assert.equal(validCoordinate(null,180),false);});
