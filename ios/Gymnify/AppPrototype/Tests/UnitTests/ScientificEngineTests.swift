import XCTest
@testable import Gymnify

final class ScientificEngineTests: XCTestCase {
    var engine: ScientificEngine!
    
    override func setUp() {
        super.setUp()
        engine = ScientificEngine(bodyWeight: 92.0, height: 185.0)
    }
    func testZNSRecoveryWindowRPE10() {
        // Critical ZNS Max (RPE 10 / Intensity >= 0.95)
        let recovery = engine.recommendedRestTime(intensity: 1.0)
        XCTAssertEqual(recovery, 360, "RPE 10 should require 6 minutes (360s) for ZNS recovery")
    }

    func testZNSRecoveryWindowRPE8() {
        // Standard Maintenance (RPE 8 / Intensity < 0.9)
        let recovery = engine.recommendedRestTime(intensity: 0.85)
        XCTAssertEqual(recovery, 180, "RPE 8 should require 3 minutes (180s) rest")
    }
    
    func test92kgOptimizationFactors() {
        XCTAssertEqual(engine.plancheNegativeIntensityFactor, 2.36, "Planche Negative Factor must be 2.36")
        XCTAssertEqual(engine.bandedFLAssistanceFactor, 1.45, "Banded FL Assistance Factor must be 1.45")
    }

    func testMaxTrainingDaysLimit92kg() {
        XCTAssertEqual(engine.maxTrainingDaysPerWeek, 5, "Max training days for 92kg must be 5")
    }
    
    func testGateProgressionVetoLogic() {
        // 5-5-5 Gate Protocol: PPT Veto Check
        // If form quality is 'breaking', progression must be blocked regardless of time
        let invalidProgression = engine.canProgressToGate(currentGate: 2, holdTime: 5.5, formQuality: "breaking")
        XCTAssertFalse(invalidProgression, "PPT Veto: Form break must block gate progression transitions")
    }
}
