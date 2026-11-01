const { Command } = require('@sapphire/framework');

const STARTING_BONUS = 250;

class Register extends Command {
    constructor(context, options) {
        super(context, {
            ...options, 
            name: 'register',
            aliases: [],
            description: 'Create a Naga account and start earning credits.',
            detailedDescription: {
                'Command Forms and Arguments': 'n.register'
            }
        });
    };

    registerApplicationCommands(registry) {
        registry.registerChatInputCommand((builder) =>
        builder
        .setName('register')
        .setDescription('Create a Naga account and start earning credits.')
    )};

    async register(messageOrInteraction) {
        try {
            const member = messageOrInteraction.member;
            const profile = await this.container.models.get('profile').findById(member.id);

            if (profile && profile.data.economy.wallet !== null) {
                return this.container.utils.sendError(messageOrInteraction.channel, 'You already have a Naga account.');
            };

            if (!profile) {
                doc = new profile({ _id: member.id });
            };

            profile.data.economy.wallet = Math.floor(Math.random() * STARTING_BONUS) + STARTING_BONUS;
            return profile.save().then(() => this.container.utils.sendSuccess(messageOrInteraction.channel, 'Naga account created. You received + ' + profile.data.economy.wallet + ' as a starting bonus.'));
        } catch (err) {
            return this.container.utils.sendError(messageOrInteraction.channel, `An error occurred: \`\`\`${err}\`\`\``);
        }
    }

    async messageRun(message) {
        this.register(message);
    };

    async chatInputRun(interaction) {
        await interaction.deferReply();
        this.register(interaction);
    };
};

module.exports = { Register };