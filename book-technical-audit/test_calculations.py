#!/usr/bin/env python3
"""Executable arithmetic and edge-case checks supporting the audit report.

These test the stated mathematical models, not firmware or hardware behavior.
"""
import unittest
from fractions import Fraction


class AuditCalculations(unittest.TestCase):
    def test_ads1115_aggregate_vs_per_channel(self):
        total_conversions_per_second = 860
        channels, bits = 4, 16
        self.assertEqual(total_conversions_per_second * bits, 13760)
        self.assertEqual(Fraction(total_conversions_per_second, channels), 215)
        self.assertEqual(215 * channels * bits, 13760)
        self.assertNotEqual(channels * bits * total_conversions_per_second, 13760)

    def test_log_duration_and_size(self):
        records, events_per_s = 4096, 100
        self.assertEqual(Fraction(records, events_per_s), Fraction(1024, 25))
        # uint32_t × 2 + uint16_t × 2 + int32_t + uint16_t × 2;
        # actual sizeof may be larger because of alignment/padding.
        field_bytes = 2 * 4 + 2 * 2 + 4 + 2 * 2
        self.assertEqual(field_bytes, 20)
        self.assertEqual(records * field_bytes, 81920)

    def test_mcp4725_byte_counts(self):
        bus_hz = 400_000
        # Device address is a byte-time; each byte includes an ACK/NACK clock.
        fast_clocks = (1 + 2) * 9
        register_write_clocks = (1 + 3) * 9
        self.assertEqual(fast_clocks, 27)
        self.assertEqual(register_write_clocks, 36)
        self.assertEqual(Fraction(fast_clocks, bus_hz), Fraction(27, 400000))
        self.assertEqual(Fraction(register_write_clocks, bus_hz), Fraction(9, 100000))

    def test_sensor_noise_referred_to_input(self):
        sensor_input_mv, gain = 2, 10
        self.assertEqual(sensor_input_mv * gain, 20)
        self.assertEqual(sensor_input_mv, 2)
        self.assertEqual(Fraction(2, gain), Fraction(1, 5))  # output-referred case only

    def test_queue_equal_rates_can_stay_bounded(self):
        backlog = 0
        for _ in range(1000):
            backlog += 1  # one arrival
            backlog -= 1  # one served
            self.assertEqual(backlog, 0)

    def test_pwm_mappings_are_not_identical(self):
        raw = 4
        self.assertEqual(raw >> 2, 1)
        self.assertEqual(raw * 255 // 1023, 0)
        self.assertEqual(1023 >> 2, 255)

    def test_i2c_clock_count(self):
        address_bytes, data_bytes = 1, 2
        ack_or_nack_clocks = 3
        self.assertEqual(8 * (address_bytes + data_bytes) + ack_or_nack_clocks, 27)
        self.assertEqual(Fraction(27, 400_000), Fraction(27, 400000))

    def test_can_efficiency_includes_payload(self):
        payload, frame_total = 64, 100
        self.assertEqual(Fraction(payload, frame_total), Fraction(16, 25))
        self.assertNotEqual(Fraction(payload, frame_total - payload), Fraction(16, 25))

    def test_h_bridge_rows_for_diagram_labels(self):
        # Q1/Q2 left high/low; Q3/Q4 right high/low.
        forward = (1, 0, 0, 1)
        reverse = (0, 1, 1, 0)
        low_brake = (0, 1, 0, 1)
        forbidden_left_shoot_through = (1, 1, 0, 0)
        for q1, q2, q3, q4 in (forward, reverse, low_brake):
            self.assertFalse((q1 and q2) or (q3 and q4))
        self.assertTrue(forbidden_left_shoot_through[0] and forbidden_left_shoot_through[1])
        source_brake = (0, 0, 1, 1)
        self.assertTrue(source_brake[2] and source_brake[3])


if __name__ == '__main__':
    unittest.main()
