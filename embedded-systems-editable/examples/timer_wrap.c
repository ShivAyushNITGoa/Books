/* Timer counter-wrap arithmetic for an inclusive 0..ARR counter.
 *
 * The hardware modulus is M = ARR + 1. A raw unsigned 32-bit subtraction is
 * modulo 2^32 and is therefore correct only when M is that same modulus.
 * This helper uses a wider intermediate and computes the elapsed position
 * modulo M. It assumes at most one full wrap between samples; a production
 * design must count additional full wraps separately.
 */
#include <stdint.h>
#include <stdio.h>

uint32_t timer_elapsed_ticks(uint16_t start, uint16_t now, uint16_t modulus)
{
    if (modulus == 0u) {
        return 0u;
    }
    if (now >= start) {
        return (uint32_t)now - (uint32_t)start;
    }
    return (uint32_t)now + (uint32_t)modulus - (uint32_t)start;
}

static int failures;

static void expect(uint16_t start, uint16_t now, uint16_t modulus,
                   uint32_t expected)
{
    const uint32_t actual = timer_elapsed_ticks(start, now, modulus);
    if (actual != expected) {
        fprintf(stderr,
                "timer_wrap failure: start=%u now=%u modulus=%u "
                "expected=%u actual=%u\n",
                start, now, modulus, expected, actual);
        failures++;
    }
}

int main(void)
{
    /* 1000-tick counter: 990 -> 0 -> 5 is 15 ticks, not 110. */
    expect(990, 5, 1000, 15);
    expect(0, 999, 1000, 999);
    expect(10, 10, 1000, 0);
    expect(5, 990, 1000, 985);

    /* Full-width counter where M equals the 16-bit arithmetic modulus. */
    expect(65530, 5, 65536, 11);
    expect(0, 65535, 65536, 65535);

    if (failures != 0) {
        fprintf(stderr, "%d timer-wrap test(s) failed\n", failures);
        return 1;
    }
    printf("OK: timer-wrap boundary tests passed\n");
    return 0;
}
