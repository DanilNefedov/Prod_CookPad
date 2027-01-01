"use client";

import * as icons from "@/shared/ui/icons";
import { GuideSection, Row } from "./GuideSection";

export function IconsSection() {
    return (
        <GuideSection title="Icons">
            <Row>
                {Object.entries(icons).map(([name, Icon]) => (
                    <Icon key={name} titleAccess={name} />
                ))}
            </Row>
        </GuideSection>
    );
}
