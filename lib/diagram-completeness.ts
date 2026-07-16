export interface DiagramCellCounts {
    vertices: number
    edges: number
}

export interface DiagramExpectations {
    expectedVertices: number
    expectedEdges: number
}

export interface DiagramDeficit {
    counts: DiagramCellCounts
    missingVertices: number
    missingEdges: number
}

/** Count draw.io vertices and edges in a raw mxCell fragment or full document. */
export function countDiagramCells(xml: string): DiagramCellCounts {
    if (!xml.trim()) return { vertices: 0, edges: 0 }

    const parser = new DOMParser()
    const document = parser.parseFromString(
        `<diagram-completeness-root>${xml}</diagram-completeness-root>`,
        "application/xml",
    )

    if (document.querySelector("parsererror")) {
        return { vertices: 0, edges: 0 }
    }

    let vertices = 0
    let edges = 0
    for (const cell of document.querySelectorAll("mxCell")) {
        if (cell.getAttribute("vertex") === "1") vertices += 1
        if (cell.getAttribute("edge") === "1") edges += 1
    }

    return { vertices, edges }
}

export function getDiagramDeficit(
    xml: string,
    expectations: DiagramExpectations,
): DiagramDeficit {
    const counts = countDiagramCells(xml)
    return {
        counts,
        missingVertices: Math.max(
            0,
            expectations.expectedVertices - counts.vertices,
        ),
        missingEdges: Math.max(0, expectations.expectedEdges - counts.edges),
    }
}
