import { describe, expect, it } from "vitest"
import {
    countDiagramCells,
    getDiagramDeficit,
} from "@/lib/diagram-completeness"

const VERTEX = `<mxCell id="node-a" vertex="1" parent="1"><mxGeometry as="geometry"/></mxCell>`
const EDGE = `<mxCell id="edge-a" edge="1" parent="1" source="node-a" target="node-b"><mxGeometry relative="1" as="geometry"/></mxCell>`

describe("countDiagramCells", () => {
    it("counts vertices and edges independently", () => {
        expect(countDiagramCells(`${VERTEX}${VERTEX}${EDGE}`)).toEqual({
            vertices: 2,
            edges: 1,
        })
    })

    it("accepts a full draw.io document", () => {
        const xml = `<mxfile><diagram><mxGraphModel><root><mxCell id="0"/>${VERTEX}${EDGE}</root></mxGraphModel></diagram></mxfile>`
        expect(countDiagramCells(xml)).toEqual({ vertices: 1, edges: 1 })
    })

    it("does not count a malformed continuation as complete cells", () => {
        expect(
            countDiagramCells(`${VERTEX}<mxCell id="edge-b" edge="1"`),
        ).toEqual({ vertices: 0, edges: 0 })
    })
})

describe("getDiagramDeficit", () => {
    it("detects missing connectors after syntactically complete XML", () => {
        expect(
            getDiagramDeficit(VERTEX, {
                expectedVertices: 1,
                expectedEdges: 3,
            }),
        ).toMatchObject({ missingVertices: 0, missingEdges: 3 })
    })

    it("reports no deficit after all planned cells are appended", () => {
        expect(
            getDiagramDeficit(`${VERTEX}${EDGE}`, {
                expectedVertices: 1,
                expectedEdges: 1,
            }),
        ).toMatchObject({ missingVertices: 0, missingEdges: 0 })
    })
})
